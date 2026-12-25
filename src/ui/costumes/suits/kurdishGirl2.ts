// The Kurdish girl, round two: sleeves as long as she is. A turquoise dress strewn with blossoms, a short coral waistcoat, a
// gold belt, loose trousers down to the ankle; from each wrist the sleeve goes on, wider and wider, down to the floor and along it.
// Her shape in plain black: a small bell with two long streamers.
// Her feeling: so proud of them. The joke: one is stuck. She pulls it straight up, then with her whole weight, and never sees that
// the foot standing on it is her own. She lifts it, it lets go all at once, she spins and ends wound up in both like a parcel.
import { Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type Tone } from '../../costume3d';
import { HEAD_D, headShade, type Fig } from '../common';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Now, type Piece, type Play } from '../kit/build';
import { D, Frame, flat, grown, mix, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { Drape, Fall, lying } from '../kit/drape';
import { bareDeep, bareFace, clothCuff, legTube, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, strandArt, turned as round } from '../kit/stuff';
import { reach, type Reach } from '../kit/real';
import { mat, place, type V3 } from '../../rig/skeleton';
import type { Beat, Feel } from '../../rig/act';
import { blossom } from './kurdishDress2';
import { shoe } from './kurdish2';

const DRESS: Tone = { c: '#1FAFC6', sh: '#173A86', op: 0.5, hi: '#8FEBEA', back: '#4C8BE0', ink: '#0E2A52' }, CORAL: Tone = { c: '#F2564E', sh: '#6A0A3E', op: 0.48, hi: '#FFAA90', back: '#D0487C', ink: '#4E0C2A' }, GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE9A8', back: '#E88A4E', ink: '#4A1420', inkW: 1.1 };
const PLUM: Tone = { c: '#7A4BC4', sh: '#2A0F5C', op: 0.5, hi: '#C3A0F4', back: '#9A5AD0', ink: '#260E4C' }, SKIN: Tone = { c: '#E3A06E', sh: '#9A4A3C', op: 0.5, hi: '#FFCFA0', back: '#D98A66', ink: '#5A2A1E' }, HAIR: Tone = { c: '#5E3B24', sh: '#2E1710', op: 0.5, hi: '#93623C', back: '#6A4030', ink: '#26120C' }, LEAF: Tone = { c: '#0F7F9E', sh: '#0E2A66', op: 0.5, hi: '#6FD8DC', ink: '#0E2A52', inkW: 1 };

const STANCE: Stance<SuitPose> = { deg: 22, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 7, chest: -4, hips: -0.08, shoulders: 0.1 },
  arms: [{ s: [-39, 84, 0], e: [-84, 100, 8], h: [-128, 72, 14], hand: 'fist' }, { s: [39, 84, 0], e: [82, 106, 0], h: [122, 126, 8], hand: 'fist' }],
  legs: [[[-16, 138, 0], [-20, 168, 8], [-24, 199, 10]], [[16, 138, 0], [22, 168, 8], [28, 199, 6]]], feet: [{ yaw: 24 }, { yaw: 20 }],
  head: { turn: -8, tilt: -5, gaze: [0, 0] },
} };
const FRAME = new Frame(STANCE, [0, 30], [15]), G = FRAME.ground;

// ---------- the skirt: a bell of cloth gathered under the belt
const CUSP: P2[] = [[-95, 183], [-73, 191], [-46, 195.5], [-16, 198], [16, 198], [46, 195.5], [73, 191], [95, 183]], FROM: P2[] = CUSP.map(([x]) => [x * 0.4, 118]);
const hem = (off = 0): P2[] => { const Q: P2[] = []; for (let i = 0; i < CUSP.length - 1; i++) { const [a, b] = [CUSP[i], CUSP[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; for (let j = 0; j < 12; j++) { const t = j / 12, w = Math.sin(Math.PI * t) ** 0.8 * l * 0.2, x = mix(a[0], b[0], t) + nx * w, y = mix(a[1], b[1], t) + ny * w, fx = mix(FROM[i][0], FROM[i + 1][0], t), d = Math.hypot(fx - x, 118 - y) || 1; Q.push([x + ((fx - x) / d) * off, y + ((118 - y) / d) * off]); } } Q.push([CUSP[7][0] - off * 0.55, CUSP[7][1] - off * 0.72]); return Q; };
const SKIRT = poly([...soften([[-34, 97], [-44, 113], [-51, 126], [-68, 147], [-87, 170], [-95, 183]], 8), ...hem(), ...soften([[95, 183], [87, 170], [68, 147], [51, 126], [44, 113], [34, 97]], 8)]);
/** Its flowers: how far round her, how far down, how big, which kind, how far turned. */
const FLOWERS: [at: number, y: number, r: number, kind: number, a: number][] = [[-62, 152, 14, 1, 0.3], [-24, 149, 18, 0, 0], [14, 163, 12.5, 1, 0.5], [40, 145, 16, 0, 0.9], [78, 158, 13, 1, 0.2], [122, 150, 16, 0, 0.5], [166, 158, 14, 1, 0], [-146, 148, 16, 0, 0.7], [-104, 160, 13, 1, 0.4]];
function skirtArt(v: View): string {
  const cr = CUSP.slice(1, 7).map((c, i) => { const f = FROM[i + 1], u = [0.62, 0.78, 0.56, 0.8, 0.6, 0.76][i]; return leaf(soften([[c[0], c[1] + 3], [mix(c[0], f[0], u * 0.5) + (i < 3 ? 1.6 : -1.6), mix(c[1], f[1], u * 0.5)], [mix(c[0], f[0], u), mix(c[1], f[1], u)]], 8), 7.4); }), top = [[-30, -48], [-10, -17], [10, 17], [30, 48]].map(([a, b], i) => leaf(soften([[a, 118], [mix(a, b, 0.4), 132], [b, 146 + (i % 2) * 7]], 8), 4.4));
  const inner = hem(17), band = poly([...hem(-2), ...inner.slice().reverse()]), dia = hem(9.4).filter((_, i) => i % 6 === 3).map(([x, y]) => fill(poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]]), GOLD.c)).join('');
  const bloom = FLOWERS.map(([t, y, r, kind, a]) => { const w = ((t + v.deg) * Math.PI) / 180, c = Math.cos(w); if (c < 0.12) return ''; return `<g transform="translate(${n(Math.sin(w) * mix(50, 84, (y - 122) / 50))} ${n(y + c * 5)}) scale(${n(Math.max(0.3, c ** 0.6))} 1)">${blossom(r, kind, a, LEAF)}</g>`; }).join('');
  return mass([SKIRT], DRESS, { dx: -10, dy: -4, over: bloom + fill(band, CORAL.c) + line(poly(inner, false), DRESS.ink!, 4.6) + line(poly(inner, false), GOLD.c, 3) + line(poly(hem(2.6), false), GOLD.c, 2.6) + dia, cast: [...cr, poly([[-60, 100], [60, 100], [52, 136], [-50, 136]])], glow: [-46, 146, 30], marks: fill([...cr, ...top].join(''), DRESS.ink!, ' fill-opacity=".3"') });
}
/** The far side of it, from inside. */
const within = () => mass([poly([...soften([[-90, 175], [-93, 183]], 3), ...soften([[-93, 183], [-40, 188], [40, 188], [93, 183]], 10), [50, 140], [-50, 140]])], { ...DRESS, c: '#156F92', hi: '#2F9CB8' }, { dx: -4, dy: 3, hi: 0, cast: [shift(SKIRT, 0, 4)] });

// ---------- above the belt
const TOP = new Lathe([[52, 28, 25], [64, 41, 35], [78, 49, 41], [96, 48, 41], [112, 46, 39], [126, 48, 41]]), VEST = new Lathe([[52, 31, 28], [62, 45, 39], [76, 53.5, 46], [94, 54, 46], [106, 51.5, 44], [116, 50, 43]]), VESTX = new Lathe([[50, 33, 30], [62, 47, 41], [76, 55.5, 48], [94, 56, 48], [106, 53.5, 46], [122, 52, 45]]);
const slit = (d: 1 | -1): P2[] => soften([[24 * d, 46], [26 * d, 66], [24 * d, 92], [28 * d, 122]], 7), bow = (v: View, y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
function vest(k: Kit, f: Fig): string {
  const v = k.F.view, body = VEST.outline(v, 53, bow(v, 114, 3)), hole = VESTX.patch([...slit(1), ...slit(-1).reverse()], v), cr = [[[-112, 112], [-104, 100], [-92, 88]], [[-66, 112], [-68, 100], [-76, 90]], [[64, 112], [68, 100], [78, 88]]].map((q) => VEST.fold(q as P2[], v, 5));
  const edge = (d: 1 | -1, a: number) => VESTX.line(slit(d).map(([t, y]) => [t + a * d, y] as P2), v), trim = ([1, -1] as const).map((d) => line(edge(d, 1), CORAL.ink!, 9) + line(edge(d, 1), GOLD.c, 6)).join('');
  const coins = ([1, -1] as const).flatMap((d) => [66, 80, 94].map((y) => { const t = 41 * d; return VEST.face(t, y, v) > 0.25 ? fill(VEST.decal(t, y, oval(0, 0, 4, 4, 24), v), GOLD.c) + fill(VEST.decal(t, y, oval(0.8, 0.8, 1.7, 1.7, 14), v), '#8A2A1C') : ''; })).join('');
  return mass([body], CORAL, { ...lit(round(VEST, v, 0.36), 'cloth', CORAL), cut: hole || undefined, cast: [headShade(f, v, k.F.pose, 3, 16), ...cr], over: coins + trim, marks: fill(cr.join(''), CORAL.ink!, ' fill-opacity=".45"') });
}
const vestCut = (k: Kit, f: Fig, ho: string) => { const a = `gv${Math.round(Math.abs(k.F.view.deg) * 10)}${ho.length}`; return `<clipPath id="${a}"><path clip-rule="evenodd" d="M-260,-260H260V360H-260Z${ho}"/></clipPath><g clip-path="url(#${a})">${vest(k, f)}</g>`; };
/** What is seen between its edges: the dress, a string of gold. */
function front(k: Kit, f: Fig): string {
  const v = k.F.view, V = VEST.outline(v, 53, 116), drops = [-20, -10, 0, 10, 20].map((t) => v.at(TOP.pt(t, bow(v, 86, 3)(t) - Math.abs(t) * 0.26, 1)) as P2), string = poly(soften([v.at(TOP.pt(-34, 70)), ...drops, v.at(TOP.pt(34, 70))], 5), false);
  return mass([TOP.outline(v, 52, 126)], DRESS, { ...lit(round(TOP, v, 0.36), 'cloth', DRESS), cast: [headShade(f, v, k.F.pose, 3, 13), shift(V, 0, -200)] }) + line(string, GOLD.ink!, 3.4) + line(string, GOLD.c, 1.8) + drops.map(([x, y], i) => mass([poly(oval(x, y + 3, i === 2 ? 6 : 4.4, i === 2 ? 6.4 : 4.8, 28))], GOLD, { dx: -1.6, dy: -1.6 })).join('');
}
/** A broad belt of gold plates, its clasp with a stone. */
function belt(v: View): string {
  const B = new Lathe([[106, 51.5, 44.5], [110, 53, 46], [118, 53.5, 46.5], [123, 52, 45]]), at = v.at(B.pt(0, 115, 3)), disc = (r: number) => poly(oval(at[0], at[1], r * 0.94, r, 40)), cuts = Array.from({ length: 15 }, (_, i) => (i * 360) / 15 + 12).map((t) => B.line([[t, bow(v, 107, 2.4)(t)], [t, bow(v, 122, 3)(t)]], v)).join('');
  return mass([B.outline(v, bow(v, 107, 2.4), bow(v, 122, 3))], GOLD, { dx: -6, dy: -3, marks: line(cuts, GOLD.ink!, 1.4, ' stroke-opacity=".6"') }) + (v.c > 0 ? mass([disc(13)], GOLD, { dx: -3.4, dy: -3.4 }) + mass([disc(7)], { ...CORAL, inkW: 1 }, { dx: -2.4, dy: -2.4 }) + fill(poly(oval(at[0] - 2.4, at[1] - 2.8, 2, 1.5, 14)), '#FFFFFF') : '');
}

// ---------- the sleeves: what goes on below the wrist, drawn straight along x
const LONG = 225, LINKS = 22, HELD = 17, SPOT: P2 = [-250, -170], wideAt = (u: number) => mix(mix(20, 18, soft(u / 0.2)), 26, soft((u - 0.15) * 1.25)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.8) / 0.2) ** 2.4));
/** Its two edges `off` units further in; to a broad soft point at its end. */
const edges = (off: number, a = 0, b = 1) => { const at = (s: 1 | -1) => Array.from({ length: 121 }, (_, i): P2 => { const u = mix(a, b, i / 120), w = wideAt(u); return [SPOT[0] + u * LONG - (u > 0.8 ? off * soft((u - 0.8) / 0.2) : 0), SPOT[1] + s * Math.max(0, w - off)]; }); return [...at(-1), ...at(1).reverse()]; };
function sleeveArt(from: number, to: number): string {
  const all = poly(edges(0)), X = (u: number) => SPOT[0] + u * LONG, Y = SPOT[1], band = (u: number, w: number) => poly([[X(u), Y - 40], [X(u) + w, Y - 40], [X(u) + w + 5, Y], [X(u) + w, Y + 40], [X(u), Y + 40], [X(u) + 5, Y]].map(([x, y], i) => [i === 5 ? x : x, y] as P2));
  const f = (u0: number, u1: number, y0: number, y1: number, w: number) => leaf(soften([[X(u0), Y + y0], [X(mix(u0, u1, 0.5)), Y + mix(y0, y1, 0.4)], [X(u1), Y + y1]], 8), w), cr = [f(-0.02, 0.42, -4, -11, 4), f(-0.02, 0.56, 4, 9, 4.6), f(0.3, 0.72, 1, -1, 3.6), f(0.62, 0.9, 13, 9, 3.6)];
  const dia = [-15, -5, 5, 15].map((y) => { const x = X(0.8) + 5.5 + 5 - Math.abs(y) * 0.24; return fill(poly([[x, Y + y - 4], [x + 4, Y + y], [x, Y + y + 4], [x - 4, Y + y]]), GOLD.c); }).join('');
  const over = fill(band(0.8, 14), CORAL.c) + line(`M${X(0.8)},${Y - 40}L${X(0.8) + 5},${Y}L${X(0.8)},${Y + 40}M${X(0.8) + 14},${Y - 40}l5,40l-5,40`, GOLD.c, 2.6) + dia + `<g transform="translate(${X(0.38)} ${Y + 1})">${blossom(12, 0, 0.4, LEAF)}</g><g transform="translate(${X(0.61)} ${Y - 2})">${blossom(10, 1, 0.9, LEAF)}</g><g transform="translate(${X(0.93)} ${Y})">${blossom(8.6, 0, 0.1, false)}</g>`;
  const art = mass([all], { ...DRESS, ink: undefined }, { dx: 0, dy: -5, over, cast: cr, marks: fill(cr.join(''), DRESS.ink!, ' fill-opacity=".34"') }) + rim(all, DRESS.ink!);
  return cutTo(art, from, to);
}
const cutTo = (art: string, from: number, to: number) => (from <= 0 && to >= 1 ? art : inside(`M${SPOT[0] + from * LONG - (from <= 0 ? 9 : 0)},${SPOT[1] - 50}H${SPOT[0] + to * LONG + (to >= 1 ? 9 : 0)}V${SPOT[1] + 50}H${SPOT[0] + from * LONG - (from <= 0 ? 9 : 0)}Z`, art));
/** Its edge: from where it leaves the sleeve (before that it is one with it) all round its end: a cord of gold, a drawn line. */
const rim = (all: string, ink: string) => { const E = (off: number) => { const e = edges(off), m = e.length / 2, a = Math.round(0.03 * 120); return poly([...e.slice(a, m), ...e.slice(m, 2 * m - a)], false); }; return inside(all, line(E(2.6), GOLD.ink!, 4.6) + line(E(2.4), GOLD.c, 3.2)) + line(E(0), ink, 1.4); };
/** Its lining. */
const liningArt = (from: number, to: number) => { const all = poly(edges(0)), X = (u: number) => SPOT[0] + u * LONG, cr = [[0, 0.5, -3, -9], [0.2, 0.8, 5, 8]].map(([a, b, y0, y1]) => leaf(soften([[X(a), SPOT[1] + y0], [X((a + b) / 2), SPOT[1] + (y0 + y1) / 2], [X(b), SPOT[1] + y1]], 6), 4)); return cutTo(mass([all], { ...CORAL, ink: undefined }, { dx: 0, dy: -5, cast: cr }) + rim(all, CORAL.ink!), from, to); };
const S = [0, 1].map((i) => new Drape(`slv${i}`, LINKS, LONG, SPOT));
const FLOOR = G - 2;
/** Where they lie when nothing happens: her right one down from her raised hand, out along the floor; her left one round and under her own foot. */
const LIE0: V3[] = [[-88, 82, 0], [-92, 126, 0], [-95, 168, 2], [-108, FLOOR, 12], [-134, FLOOR, 20], [-166, FLOOR, 10], [-190, FLOOR, 2]], LIE1: V3[] = [[84, 100, 0], [93, 140, 0], [96, 176, 4], [84, FLOOR, 17], [56, FLOOR, 15], [28, FLOOR, 4], [-6, FLOOR, 8], [-44, FLOOR, 18]];
const FALL = new Fall('sk', FRAME, 112, [0, 69, 152], [0, 93, 191]);

// ---------- wound up in both of them: a parcel
const ROLL = new Lathe([[50, 38, 34], [60, 57, 48], [74, 70, 58], [92, 76, 62], [112, 74, 60], [130, 67, 55], [146, 57, 47], [160, 47, 40], [172, 41, 36]]);
/** A turn round her: where its upper edge is at her right and at her left, how broad it is, how far it hangs in front, how loose its lower
 *  edge is (it falls open there and shows its lining); its blossoms (across her -1..1, kind, turned); the lowest first. */
interface Turn { y: [number, number]; w: number; sag: number; loose?: [from: number, to: number, by: number]; flowers?: [number, number, number][] }
const TURNS: Turn[] = [
  { y: [134, 146], w: 27, sag: 5 }, { y: [138, 112], w: 25, sag: 9, flowers: [[0.5, 1, 0.2]] }, { y: [96, 122], w: 31, sag: 8, loose: [-0.75, 0.15, 9], flowers: [[-0.3, 0, 0.5]] }, { y: [109, 86], w: 25, sag: 12, flowers: [[0.72, 1, 0.8]] },
  { y: [66, 58], w: 26, sag: 13 }, { y: [72, 90], w: 29, sag: 13, loose: [0.05, 0.85, 8], flowers: [[-0.58, 1, 0.1], [0.36, 0, 0.7]] },
];
function turnArt({ y: [yl, yr], w, sag, loose, flowers = [] }: Turn, j: number): string {
  const open = (s: number) => { if (!loose) return 0; const t = (s - loose[0]) / (loose[1] - loose[0]); return t <= 0 || t >= 1 ? 0 : loose[2] * Math.sin(Math.PI * t) ** 1.4; }, y = (s: number, d: number) => mix(yl, yr, (s + 1) / 2) + sag * (1 - s * s) + d * (1 + 0.16 * (1 - s * s)) + 1.3 * Math.sin(s * 4 + j * 2), x = (s: number, d: number) => Math.sin((s * Math.PI) / 2) * ROLL.at(y(s, d)).a;
  const run = (d: number, a = -1, b = 1) => Array.from({ length: 41 }, (_, i): P2 => { const s = mix(a, b, i / 40); return [x(s, d), y(s, d)]; }), lipAt = (off: number, a = -1, b = 1) => Array.from({ length: 41 }, (_, i): P2 => { const s = mix(a, b, i / 40); return [x(s, w), y(s, w) + open(s) - off]; });
  const up = run(0), low = lipAt(0), R: P2 = [Math.max(up[40][0], low[40][0]) + 4.4, y(1, w * 0.5)], Lq: P2 = [Math.min(up[0][0], low[0][0]) - 4.4, y(-1, w * 0.5)], d = poly([...up, ...soften([up[40], R, low[40]], 6), ...low.slice().reverse(), ...soften([low[0], Lq, up[0]], 6)]);
  const pull = j % 2 ? [[-0.98, 0.5, -0.3, 0.3], [0.97, 0.6, 0.25, 0.75], [-0.96, 0.74, -0.5, 0.8]] : [[0.98, 0.4, 0.25, 0.28], [-0.97, 0.62, -0.15, 0.74], [0.96, 0.66, 0.5, 0.72]], cr = pull.map(([a, b, c, e]) => leaf(soften([0, 0.5, 1].map((t): P2 => { const s = mix(a, c, t), q = w * mix(b, e, t); return [x(s, q), y(s, q)]; }), 7), 4.6)), top = run(3);
  // (the lining, where the lower edge falls open)
  const lining = loose ? (() => { const a = lipAt(0, loose[0], loose[1]), under = a.map(([X, Y], i): P2 => [X, Y + open(mix(loose[0], loose[1], i / 40)) * 0.75 + 0.6]); return mass([poly([...a.map(([X, Y]): P2 => [X, Y - 3]), ...under.reverse()])], CORAL, { dx: -3, dy: -2, cast: [poly([...a.map(([X, Y]): P2 => [X, Y - 4]), ...a.map(([X, Y]): P2 => [X, Y + 2.2]).reverse()])] }); })() : '';
  return lining + mass([d], DRESS, { dx: -11, dy: -4, cast: cr, over: flowers.map(([s, kind, a]) => `<g transform="translate(${n(x(s, w * 0.5))} ${n(y(s, w * 0.5) + open(s) * 0.4)}) scale(${n(Math.max(0.5, Math.cos((s * Math.PI) / 2) ** 0.5))} 1)">${blossom(Math.min(12.4, w * 0.42), kind, a, LEAF)}</g>`).join(''), marks: fill(cr.join(''), DRESS.ink!, ' fill-opacity=".34"') }) + inside(d, line(poly(lipAt(3.2), false), GOLD.ink!, 5) + line(poly(lipAt(3.2), false), GOLD.c, 3.4) + line(poly(top, false), GOLD.c, 1.6)) + line(d, DRESS.ink!, 1.4);
}
/** Inside its collar, behind her neck. */
const collarArt = () => mass([poly(oval(0, 68, 58, 21, 60))], { ...DRESS, c: '#14607F', hi: '#2F9CB8' }, { dx: 5, dy: 5, hi: 0 });

// ---------- the head: two plaits, a coral roll with blossoms on it, gold drops
const BAND = new Lathe([[-65, 48, 49, 0, -2], [-62, 56, 56, 0, -2], [-55, 63, 62, 0, -2], [-47, 65.5, 64.5, 0, -2], [-39, 63.5, 62.5, 0, -2], [-33, 57.5, 56.5, 0, -2], [-30, 50, 49, 0, -2]]), lie = (y: number) => (t: number) => y - 3.2 * Math.cos((t * Math.PI) / 180);
function band(v: View): string {
  const M = 9, d = BAND.outline(v, (t) => lie(-61)(t) - 3 * Math.abs(Math.sin(((t + 14) * M * Math.PI) / 360)), lie(-30)), side = (t: number, a: number): P2[] => soften([[t + a - 14, lie(-64)(t)], [t + a, lie(-55)(t)], [t + a + 9, lie(-42)(t)], [t + a + 24, lie(-31)(t)]], 5), all = Array.from({ length: M }, (_, i) => (i * 360) / M - 180);
  return mass([d], CORAL, { ...lit(round(BAND, v, 0.36), 'cloth', CORAL), over: all.map((t) => fill(BAND.patch([...side(t, 0), ...side(t, 13).reverse()], v), GOLD.c)).join(''), cast: all.map((t) => BAND.fold([[t - 10, lie(-63)(t)], [t + 1, lie(-54)(t)], [t + 10, lie(-42)(t)], [t + 22, lie(-32)(t)]], v, 5, true)), marks: all.flatMap((t) => [0, 13].map((a) => line(BAND.line(side(t, a), v), CORAL.ink!, 1.6, ' stroke-opacity=".8"'))).join('') });
}
const drops = (v: View) => Array.from({ length: 15 }, (_, i) => (i - 7) * 24).map((t) => { const q = BAND.face(t, -36, v); if (q < 0.18) return ''; const [x, y] = v.at(BAND.pt(t, lie(-33)(t))); return line(`M${n(x)},${n(y - 2)}v5`, GOLD.ink!, 3) + mass([poly(oval(x, y + 6.4, 4.8 * Math.max(0.5, q), 5.6, 24))], GOLD, { dx: -1.4, dy: -1.6 }); }).join('');
/** A plait: locks laid over each other from side to side, a gold tie, its tuft. */
function plait(P: P2[]): string {
  const Q = soften(P, 5), at = (t: number): P2 => { const x = t * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(x)), u = x - i; return [mix(Q[i][0], Q[i + 1][0], u), mix(Q[i][1], Q[i + 1][1], u)]; }, m = 7, one = (i: number) => { const [x, y] = at((i + 0.4) / (m + 1.7)), d = i % 2 ? 1 : -1, r = mix(12.4, 8.4, i / (m - 1)), T = (a: number, b: number): P2 => [x + d * a * r, y + b * r]; return curve([T(-0.62, -0.62), T(0.3, -0.98), T(0.98, -0.42), T(0.86, 0.34), T(0.1, 0.78), T(-0.7, 1.04), T(-0.86, 0.3)], true); };
  const [tx, ty] = at(0.84), [ex, ey] = at(1), tuft = [[-5, -1], [0, 2], [5, 0]].map(([a, b]) => leaf(soften([[tx + a * 0.4, ty], [tx + a, mix(ty, ey, 0.55)], [ex + a * 0.7, ey + 5 + b]], 6), 7));
  return tuft.map((d) => mass([d], HAIR, { dx: -2, dy: -1.5 })).join('') + Array.from({ length: m }, (_, i) => mass([one(m - 1 - i)], HAIR, { dx: -3, dy: -2.8, over: (() => { const [x, y] = at((m - 1 - i + 0.4) / (m + 1.7)), d = (m - 1 - i) % 2 ? 1 : -1; return line(poly(soften([[x + d * 7.6, y - 4], [x + d * 2, y + 1], [x - d * 6, y + 6]], 5), false), HAIR.ink!, 1.2, ' stroke-opacity=".45"'); })() })).join('') + mass([poly(oval(tx, ty - 1, 7.6, 4.6, 28))], GOLD, { dx: -2, dy: -1.5 });
}
const plaitLine = (F: Frame, i: 0 | 1): V3[] => { const d = i ? 1 : -1, [[x, y]] = F.inHead([d * 47, 20, 12]); return [0, 1, 2, 3, 4].map((j): V3 => [x + d * (3 + j * 2), y + j * 16.5, 0]); };

// ---------- the scene
const O = 0, LOOP = 11, T = { skip: O + 0.7, jerk: O + 1.0, look: O + 1.35, crouch: O + 2.0, up: O + 2.26, tug: O + 2.75, puff: O + 3.5, lean: O + 3.95, heave: O + 4.6, give: O + 5.5, oh: O + 5.8, lift: O + 6.15, off: O + 7.05, spin: O + 7.12, parcel: O + 7.62, slide: O + 8.6, out: O + 9.15, home: O + 9.7 };
type Q = Record<string, number>;
const TRUNK: Q = { px: 0, py: 0, up: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 }, FEET: Q = { x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0 };
/** A whole pose: her body, and where her hands are (in the picture). */
const pose = (at: number, d: number, feel: Feel, body: Q, h0?: Reach, h1?: Reach, lag?: Q): Beat<string> => ({ at, in: d, feel, to: reach(FRAME, { ...TRUNK, ...body }, [h0 && { on: 'world', ...h0 }, h1 && { on: 'world', ...h1 }]), lag });
/** The tug of war: upright, all her weight behind it, one foot braced against the floor: on her own sleeve. */
const PULL3: Q = { px: -26, py: -1, tall: 1.09, roll: -11, bend: -3, bend2: 3, twist: 22, hr: -9, hy: 8, hp: 10, hh: 2, s0: 0, s1: -5, ...FEET, x0: -32, x1: 60 };
const beats: Beat<string>[] = [
  pose(T.skip, 0.26, 'pop', { px: -20, py: -8, tall: 1.1, roll: 7, bend: 5, bend2: 5, twist: -8, hr: -10, hy: -10, hp: 5, ...FEET, x0: -44, y0: -34, heel0: -20, heel1: 14 }, { at: [-112, 40] }, { at: [84, 26] }),
  pose(T.jerk, 0.14, 'snap', { px: -4, py: 2, tall: 1.04, roll: 12, bend: 6, bend2: 6, hr: 12, hy: 6, hp: 8, ...FEET, x0: -20, y0: -20, heel0: 10 }, { at: [-104, 20] }, { at: [98, 18] }),
  pose(T.look, 0.3, 'pop', { px: 4, py: 2, roll: 3, bend: 2, bend2: 3, twist: 10, hr: 6, hy: 18, hp: -4, ...FEET, x0: -8 }, { at: [-84, 96], z: 10 }, { at: [92, 40] }),
  pose(T.crouch, 0.2, 'soft', { px: 10, py: 20, tall: 0.92, roll: 6, bend: 8, bend2: 6, twist: 12, hr: 8, hy: 16, hp: -8, hh: 4, ...FEET, x0: -8, x1: 14 }, { at: [62, 112], z: 34 }, { at: [70, 92], z: 24 }),
  pose(T.up, 0.16, 'snap', { px: -8, py: -9, tall: 1.13, roll: -5, bend: -4, bend2: -4, twist: 14, hr: -8, hy: 6, hp: 14, hh: 3, s0: -10, s1: -12, ...FEET, x0: -10, heel0: 34, x1: 20, heel1: 0 }, { at: [51, 80], z: 34 }, { at: [52, 59], z: 24 }),
  pose(T.puff, 0.26, 'soft', { px: 2, py: 10, tall: 0.95, roll: 4, bend: 6, bend2: 6, twist: 8, hr: -4, hy: 4, hp: -4, hh: 5, s0: 5, s1: 5, ...FEET, x1: 20 }, { at: [44, 108], z: 30 }, { at: [62, 92], z: 20 }),
  pose(T.lean, 0.24, 'pop', PULL3, { at: [2, 83], z: 26 }, { at: [16, 98], z: 34 }),
  pose(T.give, 0.3, 'soft', { px: -2, py: 6, tall: 0.97, roll: 0, bend: 5, bend2: 5, twist: 12, hr: 4, hy: 14, hp: -6, hh: 5, s0: 4, s1: 4, ...FEET, x1: 34 }, { at: [36, 112], z: 30 }, { at: [58, 92], z: 20 }),
  pose(T.lift, 0.24, 'pop', { px: -10, py: -5, tall: 1.08, roll: -4, bend: 2, bend2: 3, twist: 8, hr: 11, hy: 20, hp: -10, ...FEET, x0: 4, x1: 34, y1: -52, heel1: -34 }, { at: [-104, 58] }, { at: [86, 18] }),
  pose(T.spin, 0.12, 'snap', { px: 6, py: -8, tall: 1.12, ...FEET, x0: 12, heel0: 40, x1: -12, heel1: 40, hp: 6 }, { at: [-40, 96] }, { at: [40, 100] }),
  pose(T.parcel, 0.16, 'pop', { px: 8, py: -9, tall: 1.05, roll: 7, bend: 3, bend2: 2, hr: -15, hy: -4, hp: 5, hh: 0, ...FEET, x0: 18, heel0: 34, x1: -8, heel1: 30 }, { at: [-10, 100], z: 20 }, { at: [62, 66], z: 30, elbow: [-0.7, 1, 0.1] }),
  pose(T.out, 0.2, 'snap', { py: -8, tall: 1.12, hp: 6, ...FEET, heel0: 26, heel1: 26 }, { at: [-104, 30] }, { at: [104, 30] }),
  { at: T.home, in: 0.36, feel: 'pop', to: 'rest' } as unknown as Beat<string>,
];
const PLAY: Play = {
  open: O || undefined, loop: LOOP, beats: beats as unknown as Play['beats'], breaths: 3,
  faces: {
    warm: { xp: 'happy', gaze: [0.1, 0], act: { mouth: 'smile' } }, joy: { xp: 'excited', gaze: [0, -0.1], act: { mouth: 'cheer' } }, oh: { xp: 'wow', gaze: [0.7, 0.3], act: { mouth: 'oh' } }, look: { xp: 'happy', gaze: [0.9, 0.3], act: { mouth: 'side' } },
    grit: { xp: 'excited', act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 0.9, shut: true } } }, grit2: { xp: 'think', gaze: [0.5, -0.5], act: { mouth: 'grit' } }, puff: { xp: 'happy', gaze: [0.2, 0.2], act: { mouth: 'oh' } }, sole: { xp: 'wow', gaze: [0.6, 0.9], act: { mouth: 'gasp' } },
    laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.84, 0.84], r: [0.84, 0.84], arch: 1.1, shut: true } } },
  },
  mood: [[O, 'warm'], [T.skip, 'joy'], [T.jerk, 'oh'], [T.look + 0.1, 'look'], [T.crouch, 'look'], [T.up, 'grit'], [T.puff, 'puff'], [T.lean, 'grit'], [T.give, 'puff'], [T.oh, 'look'], [T.lift, 'sole'], [T.spin, 'oh'], [T.parcel, 'laugh'], [T.out, 'joy'], [T.home + 0.2, 'warm']],
  hands: [[[O, 'open'], [T.crouch, 'fist'], [T.give + 0.3, 'open']], [[O, 'half'], [T.crouch, 'fist'], [T.off, 'open'], [T.home, 'half']]] as Play['hands'],
  own(q) { cloth(q); },
};
/** The ways her two sleeves and her skirt go. */
function cloth(q: Now) {
  const { t, P, p, F } = q, wound = t >= T.parcel && t < T.out, w = soft((t - T.spin) / 0.3) * soft((T.out + 0.1 - t) / 0.12), grip = t > T.crouch + 0.08 && t < T.off, both = grip && t < T.give + 0.4, front = t > T.lean, held = front ? 6 : 5, on = t < T.off || t > T.home + 0.4;
  // (her free sleeve goes behind her while both hands are before her; the end of the other one comes before her with her foot)
  p.wound = wound ? 1 : 0; p.free = wound ? 0 : 1; p.tail0 = wound ? 0 : both ? 2 : 1; p.tip1 = t > T.lift + 0.06 && t < T.home ? 2 : 1; p.steps = t > T.up && t < T.off ? 1 : 0;
  FALL.step(q, { wound: w });
  const along = (i: 0 | 1, d: number): V3 => { const [, e, h] = F.arms[i], r = place(P[`fore${i}`], F.arms[i][2], [mix(e[0], h[0], d), mix(e[1], h[1], d), 0]); return [r[0], r[1], 0]; }, palm = (i: 0 | 1): V3 => { const [, e, h] = F.arms[i], l = Math.hypot(h[0] - e[0], h[1] - e[1]) / (13 * F.k), r = place(P[`hand${i}`], F.arms[i][2], [h[0] + (h[0] - e[0]) / l, h[1] + (h[1] - e[1]) / l, 0]); return [r[0], r[1], 6]; };
  const calm = Math.max(soft((t - LOOP + 1.1) / 1), soft((0.4 - t) / 0.3)), toe = F.toe[1], sole = place(P.foot1, toe, [toe[0], G - 1, 0]), foot: V3 = [sole[0], Math.min(FLOOR, sole[1]), 5];
  for (const i of [0, 1] as const) {
    const root = along(i, 0.52), e = along(i, 0), h = along(i, 1), a = S[i].seen(0), b = S[i].seen(0.1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, side = Math.abs((b[0] - a[0]) * (h[1] - e[1]) - (b[1] - a[1]) * (h[0] - e[0])) / l;
    // (it hangs from all of her forearm: broad where that lies across it, narrow where it runs along it)
    const wide = (j: number) => mix(mix(0.62, 1, side), 1, soft(j / 4));
    if (wound && i) { const at = place(P.pelvis, F.pelvis, [F.pelvis[0] + 32, F.pelvis[1] - 6, 0]); S[1].step(q, { root: at, reel: 15 / LINKS, floor: FLOOR, way: 1, wide: () => 0.9 }); continue; }
    S[i].step(q, i ? { root, holds: [...(grip ? [{ u: held / LINKS, to: palm(1) }] : []), ...(both && !front ? [{ u: 7 / LINKS, to: palm(0) }] : []), ...(on ? [{ u: HELD / LINKS, to: foot }] : [])], floor: FLOOR, lies: lying(S[1], LIE1), calm, way: 1, wide }
      : { root, floor: FLOOR, lies: lying(S[0], LIE0), calm, way: -1, wide, wind: both ? [-900, 0, 0] : undefined });
  }
}

export const girl2: Costume = {
  id: 'kurdishGirl2', who: { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  chains: (F) => ({ ...Object.fromEntries(([0, 1] as const).map((i) => [`plait${i}`, { on: 'head', s: { pts: plaitLine(F, i), firm: [17, 12] as [number, number], keep: 0.4, most: 0.55, weight: 640, hangs: true, turn: 0.85 } }])), drops: { on: 'head', swing: 'drops', s: { pts: F.inHead([0, -31, 60], [0, -21, 60], [0, -11, 60]).map(flat), firm: [12, 9], keep: 0.3, most: 0.3, weight: 700 } } }),
  own: (F) => ({ crown: { on: 'head', at: F.inHead([0, -46, 0])[0] }, ...S[0].bones(), ...S[1].bones(), ...FALL.bones() }),
  body(f, F, k) {
    const v = F.view, W: [number, number, number] = [21.5, 19, 16], onTrunk = (p: V3) => F.trunk(p[1]), deepT = deepLathe(TOP, v), free = { by: 'free', is: 1 }, wound = { by: 'wound', is: 1 }, only = (L: Piece[], when: { by: string; is: number }): Piece[] => (k.still ? L : L.map((p) => { const a = p as Art; return { ...a, when: a.when ? { ...a.when, and: when } : when } as Art; }));
    const side = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const cloth = (i: 0 | 1, name: string, from: number, to: number, by: string, is: number): Art[] => (k.still ? [] : [{ name: `${name}b`, svg: liningArt(from, to), on: S[i].on(true), cell: 5, placed: true, when: { by, is } }, { name, svg: sleeveArt(from, to), on: S[i].on(), cell: 5, placed: true, when: { by, is } }]);
    // (the waistcoat's armhole over the sleeve's round top)
    const strap = (i: 0 | 1): Piece => { const d = i ? 1 : -1, oh = oval(94 * d, 86, 44, 28, 72), ho = VESTX.patch(oh, v), keep = VESTX.patch([[80 * d, 44], [30 * d, 44], [30 * d, 112], [80 * d, 112]], v), rim = VEST.line([...oh, oh[0]] as P2[], v); return { name: `strap${i}`, svg: keep && ho ? inside(keep, vestCut(k, f, ho)) + inside(VEST.outline(v, 52, 113), inside(keep, line(rim, CORAL.ink!, 6.4) + line(rim, GOLD.c, 4))) : undefined, on: onTrunk, deep: deepT, cell: 9, morph: [k.breath()] }; };
    const arm = (i: 0 | 1, sleeve: Piece[]): Piece[] => [...only(inkArm(k, i, W, DRESS), free), ...sleeve, ...only([...k.hand(i, { k: 1.02, tone: SKIN }), clothCuff(k, i, { tone: CORAL, trim: GOLD.c, w: [14.6, 15.4], long: 8 }), k.arm(i, W, DRESS, { band: [2.6, 11] }), elbowFolds(k, i, 13, DRESS.ink!, side(i)), ...cuffLine(k, i, 11.8, DRESS), strap(i)], free)];
    const turnOn = (p: V3) => { const u = soft((p[1] - 118) / 24); return [...F.trunk(p[1]).map(([b, w]): [string, number] => [b, w * (1 - u)]), ['pelvis', u] as [string, number]]; };
    const turns = TURNS.map((q, j): Art => ({ name: `turn${j}`, svg: turnArt(q, j), on: turnOn, cell: 9, when: wound }));
    return [
      ...k.floor({ rx: 78 }), ...cloth(0, 'far0', 0, 1, 'tail0', 2), ...cloth(1, 'end1', 0.66, 1, 'tip1', 1), ...(k.still ? [] : [{ name: 'collar', svg: collarArt(), on: onTrunk, cell: 9, when: wound }]), ...[F.far, F.near].flatMap((i) => [shoe(k, i, CORAL.c), ...trouser(k, i)]),
      { name: 'within', svg: within(), on: FALL.on, cell: 9 }, { name: 'skirt', svg: skirtArt(v), on: FALL.on, cell: 7 },
      ...only([{ name: 'front', svg: front(k, f), on: onTrunk, deep: deepT, cell: 8, morph: [k.breath()] }, { name: 'vest', svg: vest(k, f), on: onTrunk, deep: deepT, cell: 8, morph: [k.breath()] }, { name: 'belt', svg: belt(v), on: onTrunk, deep: deepT, cell: 8 }], free),
      ...cloth(1, 'tip1', 0.66, 1, 'tip1', 2), ...arm(1, cloth(1, 'slv1', 0, 0.71, 'free', 1)), ...arm(0, cloth(0, 'slv0', 0, 1, 'tail0', 1)),
      ...(k.still ? [] : [...turns.slice(0, 5), ...k.hand(1, { k: 1.02, tone: SKIN }).map((p) => ({ ...p, name: `w${p.name}`, when: { ...p.when!, and: wound } })), ...turns.slice(5)]),
      ...(k.still ? [] : [{ ...shoe(k, 1, CORAL.c) as Art, name: 'step1', when: { by: 'steps', is: 1 } }]),
      HEAD,
    ];
  },
  head(f, v, k) {
    const deep = ((d) => (x: number) => d(x, -46))(deepLathe(BAND, v)), F = k.F, d = BAND.outline(v, lie(-62), lie(-30)), bloomAt = (t: number, y: number, r: number, kind: number, a: number) => { const [x, Y] = v.at(BAND.pt(t, y, 4)), q = BAND.face(t, y, v); return q < 0.05 ? '' : `<g transform="translate(${n(x)} ${n(Y)}) scale(${n(Math.max(0.55, q))} 1)">${blossom(r, kind, a, LEAF)}</g>`; };
    return [
      ...(k.still ? [] : ([0, 1] as const).map((i) => k.hang(`plait${i}`, plait(plaitLine(F, i).map(([x, y]) => [x, y] as P2)), { cell: 6 }))),
      { name: 'face', svg: (q) => inside('M-90,-57H90V120H-90Z', bareFace(f, v, q, `<g opacity=".28">${inside(HEAD_D, fill(shift(d, 1, 8), '#4A1626'))}</g>`)), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'drops', svg: drops(v), deep, on: 'crown', cell: 8, morph: [{ by: 'drops', d: (_: V3, _x: number, y: number): V3 => [(y + 38) * 0.9, 0, 0] }] },
      { name: 'band', svg: band(v), deep, on: 'crown', cell: 12 }, { name: 'blooms', svg: bloomAt(-66, -60, 15, 1, 0.4) + bloomAt(-8, -60, 13, 1, 0.2) + bloomAt(-36, -63, 20, 0, 0), deep, on: 'crown', cell: 9 },
    ];
  },
  play: PLAY,
  film: { bg: 'E9D8F6', at: [-12, 56], high: 470 },
};
/** Loose trousers, gathered in a band of gold at the ankle. */
function trouser(k: Kit, i: 0 | 1): Piece[] {
  const v = k.F.view, [h, kn, a] = k.F.pose.legs[i], L = legTube([20, 21, 20, 18.5, 13.5]), T3 = { pts: L.pts([[h[0], h[1] + 6, h[2]], kn, a]), w: L.w }, out = tube(T3.pts, T3.w, v, 9), [ax, ay] = v.at(a), d = i ? 1 : -1;
  const cr = [[-7, 17, -9], [1, 21, 2], [8, 15, 10]].map(([x, y, b]) => leaf(soften([[ax + x, ay - 3], [ax + (x + b) / 2, ay - y * 0.6], [ax + b, ay - y]], 6), 4)), ring = (y: number, w: number): P2[] => soften([[ax - w, ay + y - 1], [ax, ay + y + 3.4], [ax + w, ay + y - 1]], 6);
  return [{ name: `leg${i}`, svg: mass([out], PLUM, { ...lit(round(T3, v, 0.4), 'cloth', PLUM), cast: [...cr, ...(i === k.F.near ? [] : [poly(oval(ax + d * 10, ay - 30, 16, 34, 30))])], marks: fill(cr.join(''), PLUM.ink!, ' fill-opacity=".35"') }), on: (p) => k.F.leg(i, p[0], p[1]), cell: 7 },
    { name: `ankle${i}`, svg: mass([poly([...ring(-6, 14.6), ...ring(1.5, 14.6).reverse()])], GOLD, { dx: -3, dy: -2 }), on: `cuff${i}`, cell: 30 }];
}
void [strandArt, turned, grown, mat, D];
