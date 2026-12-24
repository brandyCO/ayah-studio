// The Somali dirac and garbasaar (outfit, woman). One shape in plain black: a tall slim column of a dress and, off one side
// of it, a great sail of shawl, held up and out by one hand at its corner, the wind in it. Light turquoise voile, a sunset
// orange shawl with a deep red border and a gold edge; in the other hand a little clay dabqaad, its incense rising.
// It arrives the way a garbasaar settles: the shawl floats down out of the sky first, and she is under it.
// Its joke: she wafts the incense up into the shawl, the way the clothes are scented at home; the smoke fills it, the sail
// swells, and lifts her up on her toes, higher, almost off the ground, until she lets a little out and comes down laughing.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Piece } from '../kit/build';
import { mix, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const VOILE: Tone = { c: '#36B9B1', sh: '#0E5C66', op: 0.48, hi: '#7FDCD3' }, SHAWL: Tone = { c: '#F58A2C', sh: '#A8331C', op: 0.46, hi: '#FFB55E' };
const BORDER: Tone = { c: '#B7263A', sh: '#5E0B22', op: 0.5, hi: '#DC4A55' }, GOLD = '#FFD25A', CLAY: Tone = { c: '#C8693E', sh: '#6A2412', op: 0.5, hi: '#E89062' };
const SLEEVE: Tone = { c: '#36B9B1', sh: '#0E5C66', op: 0.48 }, SOLE: Tone = { c: '#7A3A22', sh: '#3A160A', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 6, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dirac: narrow at the shoulders, falling straight and long, a little wider at the hem, to the ankles. */
const DIRAC = new Lathe([[48, 26, 24], [58, 38, 33], [72, 45, 38], [92, 44, 37], [110, 41, 35], [130, 44, 37], [160, 46, 39], [188, 50, 42], [201, 52, 43], [204, 49, 41]]);
const HEM = 201, DEG = 10;
/** The shawl over her head, round her face, under her chin. */
const HOOD = new Lathe([[-80, 0, 0], [-76, 27, 28, 0, -2], [-62, 49, 51, 0, -2], [-36, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 54, 50], [58, 47, 44], [70, 44, 41], [80, 47, 43]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How she stands: tall and light, the weight on one foot, the other toe back; one arm up and out holding the shawl's corner
 *  to the wind, the incense held low and out to the other side. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 10, chest: -7, hips: -0.08, shoulders: 0.1 },
  arms: [{ s: [-36, 84, 0], e: [-76, 48, -8], h: [-100, -6, -10] }, { s: [36, 84, 0], e: [60, 114, 10], h: [88, 132, 22] }],
  legs: [[[-14, 138, 0], [-12, 168, 8], [-8, 199, 12]], [[14, 138, 0], [17, 168, 4], [20, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 12, tilt: -7, gaze: [-0.3, -0.1] },
} };

/** The sail: from behind her head out to her hand, down past her hip, in to her back. Picture points, from the frame. */
function sailPts(F: Frame) {
  const h = F.arms[0][2], s = F.arms[0][0], head = F.inHead([-30, -64, -20])[0], back = F.inHead([-46, 30, -30])[0];
  const tip: P2 = [h[0] + 2, h[1] + 2], low: P2 = [h[0] - 64, 156], hip: P2 = [s[0] + 4, 150];
  return { tip, low, hip, head: [head[0], head[1]] as P2, back: [back[0], back[1]] as P2 };
}
/** A curve from a to b bowed out by k, with w waves of size r along it. */
function wavy(a: P2, b: P2, k: number, w: number, r: number, m = 24): P2[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return Array.from({ length: m + 1 }, (_, i) => { const u = i / m, o = k * 4 * u * (1 - u) + r * Math.sin(u * Math.PI * w * 2) * Math.sin(u * Math.PI); return [a[0] + dx * u + nx * o, a[1] + dy * u + ny * o] as P2; });
}
/** The sail's picture: a wide soft shawl pulled out from the fist at its corner, its free edge rippling, a red border with
 *  gold dots and a fringe along the bottom, folds fanning from the grip. */
function sailArt(F: Frame) {
  const P = sailPts(F), top = wavy(P.head, P.tip, -14, 0, 0, 12), free = wavy(P.tip, P.low, 30, 1.5, 6), hem = wavy(P.low, P.hip, 12, 1.5, 5), back = wavy(P.hip, P.back, 4, 0, 0, 8);
  const out = poly([...top, ...free.slice(1), ...hem.slice(1), ...back.slice(1)]);
  const lift = (Q: P2[], k: number): P2[] => Q.map(([x, y], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + ((b[1] - a[1]) / l) * k, y - ((b[0] - a[0]) / l) * k]; });
  const edge = [...free, ...hem.slice(1)], band = poly([...edge, ...lift(edge, 13).reverse()]);
  const folds = [0.25, 0.45, 0.65, 0.85].map((u) => { const e = edge[Math.round(u * (edge.length - 1))], g: P2 = [P.tip[0] + 8, P.tip[1] + 10], m: P2 = [mix(g[0], e[0], 0.55) + 10, mix(g[1], e[1], 0.55) + 4]; return leaf(soften([g, m, e], 6), 6.5 + u * 2); });
  const dots = lift(edge, 6.5).filter((_, i) => i % 3 === 1).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.3" fill="${GOLD}"/>`).join('');
  const fringe = hem.filter((_, i) => i % 2 === 0).map(([x, y], i) => { const a = hem[Math.min(hem.length - 1, i * 2 + 1)]; void a; return `M${n(x)},${n(y)}l${n(-1.5)},${n(9)}`; }).join('');
  return line(fringe, GOLD, 3.2) + mass([out], SHAWL, { dx: -10, dy: -4, cast: folds, over: mass([band], BORDER, { dx: -3, dy: -2, over: dots }) + line(curve(edge), GOLD, 2.6) });
}

const beats: Move[] = [];
const O = 0.5, LOOP = 6;

export const somali: Costume = {
  id: 'somali', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F6D9A8', at: [-10, 40], high: 470 },
  body(f, F, k) {
    const v = F.view, B = DIRAC, bodyD = B.outline(v, 48, HEM), deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs;
    // ---- under the hem only her sandals
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 12), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 206, 16), [12, 6, 18], -3, yd).outline(v)], { c: '#C98262', sh: '#7A3A2A', op: 0.5 }, { dx: -2, dy: -2 });
    };
    // ---- the dirac: voile, gold round the neck, three big pale blossoms near the hem, soft folds where it falls
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const band = B.patch([...neck(50), ...neck(56).reverse()], v);
    const bloom = (th: number, y: number, r: number) => [0, 72, 144, 216, 288].map((a) => fill(B.decal(th, y, oval(Math.cos((a * Math.PI) / 180) * r * 0.55, Math.sin((a * Math.PI) / 180) * r * 0.55, r * 0.5, r * 0.32, 18, a), v), VOILE.hi!)).join('') + fill(B.decal(th, y, oval(0, 0, r * 0.22, r * 0.22, 12), v), GOLD);
    const blooms = bloom(-30, 176, 15) + bloom(18, 168, 13) + bloom(60, 180, 14) + bloom(-70, 160, 11);
    const folds = [[-40, 140, 196, -6], [-8, 144, 198, 3], [26, 140, 196, 5], [56, 138, 194, 8]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const chainP = Array.from({ length: 19 }, (_, q): P2 => { const t = -60 + q * (120 / 18); return [t, 72 + 14 * Math.cos((t * Math.PI) / 120)]; });
    const coins = chainP.filter((_, q) => q % 3 === 0).map(([t, y], q) => fill(B.decal(t, y + 5, oval(0, 0, q === 3 ? 6.5 : 4, q === 3 ? 7.5 : 4.6, 16), v), GOLD) + fill(B.decal(t, y + 5, oval(-1, -1, q === 3 ? 2.6 : 1.6, q === 3 ? 3 : 1.8, 10), v), '#FFF1B8')).join('');
    const necklace = line(B.line(chainP, v), GOLD, 2.6) + coins;
    const dress = mass([bodyD], VOILE, { dx: -14, dy: -5, cast: [shade, ...folds], over: blooms + necklace + mass([band], { c: GOLD, sh: '#B07A1A', op: 0.4 }, { dx: -1, dy: -1 }) + line(B.ring(() => 197, v), GOLD, 3) });
    // ---- the dabqaad: a clay goblet, a carved band, embers in the bowl, a thread of smoke
    const [, e1, w1] = F.arms[1], a1 = Math.atan2(w1[1] - e1[1], w1[0] - e1[0]), hc: P2 = [w1[0] + Math.cos(a1) * 30, w1[1] + Math.sin(a1) * 30 - 2], D = (x: number, y: number): P2 => [hc[0] + x, hc[1] + y];
    const pot = poly(soften([D(-20, -52), D(-17, -39), D(-7, -32), D(-4, -14), D(-4, 10), D(-14, 18), D(-15, 24), D(15, 24), D(14, 18), D(4, 10), D(4, -14), D(7, -32), D(17, -39), D(20, -52)], 3));
    const carve = [-12, -4, 4, 12].map((x) => `<path d="M${n(D(x - 3.4, -47)[0])},${n(D(x, -47)[1])}L${n(D(x, -40)[0])},${n(D(x, -40)[1])}L${n(D(x + 3.4, -47)[0])},${n(D(x, -47)[1])}Z" fill="#F4E2C8"/>`).join('');
    const dab = mass([pot], CLAY, { dx: -3, dy: -2, over: carve + line(poly([D(-14, 18), D(14, 18)], false), '#F4E2C8', 2.4) + `<path d="${poly(oval(D(0, -52)[0], D(0, -52)[1], 20, 5, 22))}" fill="#3A160A"/><path d="${poly(oval(D(-2, -53)[0], D(-2, -53)[1], 10, 2.6, 16))}" fill="#FF7A2A"/><circle cx="${n(D(5, -53)[0])}" cy="${n(D(5, -53)[1])}" r="2.4" fill="#FFD25A"/>` });
    const smoke = [[-6, 0], [5, 1], [0, 2]].map(([x, q]) => { const c = D(x, -58), pts = soften([c, [c[0] - 9, c[1] - 16], [c[0] + 7, c[1] - 32], [c[0] - 8, c[1] - 50], [c[0] + 4, c[1] - 66 - q * 8]], 6); return `<path d="${leaf(pts, 6.5 - q * 1.5, true)}" fill="#E8E4F0" fill-opacity="${0.75 - q * 0.15}"/>`; }).join('');
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: VOILE, trim: GOLD, w: [10.5, 13], long: 10 });
    const W: [number, number, number] = [14, 12.5, 11], far = F.far, near = F.near;
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...(i === 1 ? [{ name: 'dab', svg: dab + smoke, on: 'hand1', cell: 40, placed: true }] : []), ...k.hand(i, { part: 'front' }), ...(i === 0 ? [{ name: 'tuft', svg: tuft, on: 'hand0', cell: 40, placed: true }] : []), k.arm(i, W, SLEEVE), cuff(i)];
    const s0 = F.arms[0][0], drapeP: P2[] = soften([[-46, 46], [-24, 58], [-14, 76], [-12, 100], [-20, 124], [-30, 140], [s0[0] - 16, 142], [s0[0] - 18, 110], [s0[0] - 14, 80], [-54, 54]], 8);
    const drapeEdge = soften([[-24, 58], [-14, 76], [-12, 100], [-20, 124], [-30, 140]], 8), drapeIn = drapeEdge.map(([x, y]) => [x - 9, y + 1] as P2);
    const drape = mass([poly(drapeP)], SHAWL, { dx: -6, dy: -4, cast: [leaf(soften([[-50, 60], [-34, 92], [-40, 132]], 6), 7), leaf(soften([[-30, 64], [-22, 96], [-28, 128]], 6), 5)], over: mass([poly([...drapeEdge, ...drapeIn.reverse()])], BORDER, { dx: -2, dy: -1 }) + line(curve(drapeEdge), GOLD, 2.4) });
    const tuft = (() => { const [, e0, w0] = F.arms[0], a = Math.atan2(w0[1] - e0[1], w0[0] - e0[0]), c: P2 = [w0[0] + Math.cos(a) * 24, w0[1] + Math.sin(a) * 24 - 16]; const T: P2[] = soften([[c[0] - 12, c[1] + 6], [c[0] - 6, c[1] - 6], [c[0] + 4, c[1] - 12], [c[0] + 18, c[1] - 4], [c[0] + 22, c[1] + 12], [c[0] + 10, c[1] + 8], [c[0] + 2, c[1] + 10]], 4), E: P2[] = soften([[c[0] + 4, c[1] - 12], [c[0] + 18, c[1] - 4], [c[0] + 22, c[1] + 12]], 4); return mass([poly(T)], SHAWL, { dx: -3, dy: -3, over: line(poly(E, false), BORDER.c, 4) + E.filter((_, i) => i % 3 === 1).map(([x, y]) => `<path d="M${n(x)},${n(y)}l2,7" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>`).join('') }); })();
    const sailOn = (p: V3) => { const h = F.arms[0][2], d = Math.hypot(p[0] - h[0], p[1] - h[1]), u = Math.exp(-((d / 70) ** 2)); return [['hand0', u], ['chest', 1 - u]] as [string, number][]; };
    return [
      ...k.floor({ rx: 70 }),
      { name: 'sail', svg: sailArt(F), on: sailOn, cell: 10, placed: true },
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'dress', svg: dress, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02)] },
      { name: 'drape', svg: drape, on: (p: V3) => F.trunk(p[1]), cell: 8 },
      HEAD,
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A2A1C"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.12, y * 1.08 + 1] as P2).reverse()], v);
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C9663E'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SHAWL, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: shows && edge ? mass([edge], BORDER, { dx: -2, dy: -2 }) : '' }), deep: deepLathe(HOOD, v), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: {}, beats,
    faces: { warm: { xp: 'happy', gaze: [-0.3, -0.1] } },
    mood: [[0, 'warm']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
  },
};
