// The Uyghur atlas and doppa (outfit, woman). One shape in plain black: a square little cap sitting up on a round hooded
// head, two elbows thrown wide either side of it, and below them a loose dress that only ever widens, shoulders to calf,
// over straight trousers. Atlas silk in magenta with saffron and white flames running down it (the ikat, its edges
// feathered); a saffron scarf round her face; a long open black velvet kamzur over the dress; the doppa black with white
// almond flowers on each of its four sides.
// Its joke: the doppa will not sit straight. She sets it square with the fingertips of both hands, lets go, and it hops back
// crooked. It arrives the way the silk comes from the loom: a bolt of atlas unrolls across the floor and she steps out of it.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Now, type Piece } from '../kit/build';
import { type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const ATLAS: Tone = { c: '#D4246E', sh: '#7E0F44', op: 0.46, hi: '#F25C97' }, SAFFRON = '#F7A928', WHITE = '#FFF3DE', INK = '#2A2160';
const SCARF: Tone = { c: '#F6A62A', sh: '#A85614', op: 0.44, hi: '#FFC860' }, VELVET: Tone = { c: '#24202E', sh: '#07060C', op: 0.6, hi: '#4A4258' };
const LOZIM: Tone = { c: '#A3195A', sh: '#560A2E', op: 0.46 }, CAP: Tone = { c: '#1E1B26', sh: '#050408', op: 0.6 }, GOLD = '#FFCF55';
const SOLE: Tone = { c: '#2A1A14', sh: '#0E0806', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dress: no waist at all, a trapezoid that widens from the shoulders all the way down to the calf. */
const DRESS = new Lathe([[48, 26, 24], [58, 39, 34], [74, 45, 39], [96, 50, 43], [120, 57, 48], [146, 66, 55], [172, 74, 60], [190, 78, 62], [194, 78.5, 62]]);
const HEM = 192, DEG = 8;
/** The kamzur: a long loose velvet vest, a little wider than the dress, open down the front, to the hip. */
const VEST = new Lathe([[50, 28, 26], [60, 41, 36], [78, 47.5, 41], [100, 52.5, 45], [122, 59.5, 50], [128, 60.5, 51]]);
/** The scarf round her face and under her chin, drawn close to the head (the doppa sits on it). */
const HOOD = new Lathe([[-78, 0, 0], [-74, 27, 28, 0, -2], [-60, 48, 50, 0, -2], [-36, 60, 60, 0, -2], [0, 62, 59, 0, -2], [26, 59, 55, 0, -1], [44, 53, 49], [58, 46, 43], [70, 43, 40], [80, 46, 42]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How she stands: weight on her far foot, the near hand holding the side of her skirt out between two fingers, looking down
 *  at its flames, delighted; the far arm easy at her side. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: -3, chest: 3, hips: 0, shoulders: -0.03 },
  arms: [{ s: [-44, 74, 0], e: [-66, 108, 2], h: [-76, 140, 10] }, { s: [44, 74, 0], e: [50, 114, 14], h: [16, 96, 36] }],
  legs: [[[-12, 138, 0], [-13, 168, 6], [-14, 199, 8]], [[12, 138, 0], [12, 168, 4], [11, 199, 2]]], feet: [{ yaw: 22 }, { yaw: 10 }],
  head: { turn: -16, tilt: 8, gaze: [-0.5, 0.8] },
} };

/** A trouser leg under the dress: straight, to the ankle, `X` its ankle. */
const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[150, 15, 17], [168, 13.5, 15.5], [186, 12.5, 14.5], [199, 12, 14]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 150) / 49); return [y, a, b, d * 14 * (1 - k) + (X + d * 2) * k, Z * k] as [number, number, number, number, number]; }));

/** The doppa: a small cap sitting down on the scarf. A round gold band, short sides, then a soft four-cornered crown rising
 *  to a gentle peak; a white almond curving along each of its four sides, a white seam up each corner to the peak. */
const DOPPA = new Lathe([[-104, 0.5, 0.5, 0, 1], [-103, 9, 8.5, 0, 1], [-100.5, 21, 20, 0, 1], [-96, 31, 29.5, 0, 1], [-89, 36.5, 34.5, 0, 1], [-78, 38, 36, 0, 1], [-66, 37, 35, 0, 1]]);
function doppa(v: View) {
  const D = DOPPA, ALM: P2[] = [[0, 6], [-5, 4.5], [-7, -0.5], [-5, -6], [0, -9.5], [5, -12], [10, -15.5], [8.5, -11], [6.5, -6], [6.5, -0.5], [4, 4.5]], IN = ALM.map(([x, y]): P2 => [x * 0.45 - 0.5, y * 0.45 + 1.5]);
  const face = (t: number) => D.face(t, -80, v) > 0.15;
  let over = '';
  for (const t of [-90, 0, 90, 180]) if (face(t)) over += fill(D.decal(t, -80, ALM.map(([x, y]) => [x * 2, y * 1.05]), v), WHITE) + fill(D.decal(t, -80, IN.map(([x, y]) => [x * 2, y * 1.05]), v), CAP.c) + fill(D.decal(t - 22, -76, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE) + fill(D.decal(t + 22, -78, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE);
  for (const t of [-45, 45, 135, -135]) over += line(D.line([[t, -72], [t, -89], [t * 0.8, -98], [0, -104]], v), WHITE, 1.8);
  const band = D.patch([[-180, -66], [180, -66], [180, -73], [-180, -73]], v);
  return mass([D.outline(v)], CAP, { dx: -4, dy: -3, hi: 0.6, over }) + mass([band], { c: GOLD, sh: '#A8741A', op: 0.45 }, { dx: -2, dy: -2 }) + line(D.ring(() => -69.5, v), '#FFE9A8', 1.2);
}

export const uyghur: Costume = {
  id: 'uyghur', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FE3C6', at: [0, 20], high: 500 },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -84, 0])[0] } }; },
  body(f, F, k) {
    const v = F.view, B = DRESS, legs = F.pose.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    // ---- lozim: straight trousers under the dress, a gold cuff at the ankle
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], LOZIM, { dx: -6, dy: -3, over: line(L[i].ring(() => 195, v), GOLD, 3) }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    const ankle = (i: 0 | 1): Piece => { const a = legs[i][2], cx = a[0] + (i ? 2 : -2); return { ...k.foot(i, fill(new Lathe([[186, 7.5, 7.5, cx, a[2]], [206, 8, 8, cx, a[2]]]).outline(v), SKIN.sh)), name: `ankle${i}` }; };
    // ---- little black shoes, a gold point at the toe
    const shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      const toe = v.at(Pp(0, 205, 30));
      return k.foot(i, mass([new Egg(Pp(0, 208, 10), [13, 4, 25], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 204, 12), [12, 6.5, 22], -3, yd).outline(v)], VELVET, { dx: -2, dy: -2 }) + `<circle cx="${n(toe[0])}" cy="${n(toe[1])}" r="2.6" fill="${GOLD}"/>`);
    };
    // ---- the atlas: magenta silk; saffron and white flames running down it in bands, their edges feathered like ikat
    const flame = (t0: number, w: number, y0: number, y1: number, col: string, jag: number) => {
      const m = 12, l: P2[] = [], r: P2[] = [];
      for (let q = 0; q <= m; q++) { const y = y0 + ((y1 - y0) * q) / m, z = (q % 2 ? 1 : -1) * jag, sw = Math.sin((q / m) * Math.PI * 1.5) * 3; l.push([t0 - w / 2 + z + sw, y]); r.push([t0 + w / 2 - z + sw, y]); }
      return fill(B.patch([...l, ...r.reverse()], v), col);
    };
    let ikat = '';
    for (let j = 0; j < 12; j++) { const t = -180 + j * 30; ikat += flame(t, 16, 80, HEM - 2, SAFFRON, 2.6) + flame(t, 4.5, 84, HEM - 6, WHITE, 1.4) + flame(t + 15, 5, 90, HEM - 4, INK, 1.4); }
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const folds = [[-34, 128, 172, -6], [6, 132, 174, 3], [40, 128, 172, 7]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const dress = mass([B.outline(v, 48, HEM)], ATLAS, { dx: -14, dy: -5, cast: [shade, ...folds], over: ikat + line(B.ring(() => HEM - 1, v), GOLD, 3.4) + mass([B.patch([...neck(50), ...neck(55).reverse()], v)], { c: GOLD, sh: '#B07A1A', op: 0.4 }, { dx: -1, dy: -1 }) });
    // ---- the kamzur: black velvet, open down the front, a gold braid along its edges and its hem
    const front = 22, open: P2[] = [[front, 52], [front + 4, 128], [360 - front - 4, 128], [360 - front, 52]].map(([t, y]) => [t - 180 + 180, y] as P2);
    void open;
    const panel = (s: 1 | -1) => { const a = s * front, b = s * 172; return VEST.patch([[a, 54], [a + s * 3, 127], [b, 127], [b, 54]], v); };
    const edge = (s: 1 | -1) => VEST.line([[s * front, 54], [s * (front + 3), 127]], v);
    const braid = line(edge(1), GOLD, 5) + line(edge(-1), GOLD, 5) + line(VEST.line(Array.from({ length: 30 }, (_, q): P2 => [-170 + q * (340 / 29), 126.5]), v), GOLD, 4.5);
    const vest = mass([panel(1), panel(-1)], VELVET, { dx: -8, dy: -4, cast: [shade] }) + braid;
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: ATLAS, trim: GOLD, w: [10.5, 13], long: 10 });
    const W: [number, number, number] = [14, 12.5, 11];
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, ATLAS), cuff(i)];
    return [
      ...k.floor({ rx: 66 }),
      ankle(far), leg(far), shoe(far), ankle(near), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'dress', svg: dress, on: F.robe(0.25), deep: deepLathe(B, v), cell: 8, morph: [k.breath(0.02), { by: 'tug', d: (_p: V3, x: number, y: number): V3 => { const ky = Math.max(0, Math.min(1, (y - 96) / 56)) * Math.max(0, 1 - Math.max(0, y - 168) / 30), kx = Math.max(0, Math.min(1, (-x - 18) / 50)), w = ky * kx; return [-32 * w * w * (3 - 2 * w), -5 * w, 0]; } }] },
      { name: 'vest', svg: vest, on: (p) => F.trunk(p[1]), deep: (x, y) => deepLathe(VEST, v)(x, y) + 1, cell: 8 },
      ...arm(far),
      HEAD,
      ...arm(near),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3, D = doppa(v);
    const under = `<g opacity=".26"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A3A10"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v);
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C46A1C'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SCARF, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: shows && edge ? mass([edge], ATLAS, { dx: -2, dy: -2 }) : '' }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      { name: 'doppa', svg: D, deep: (x: number, y: number) => deepLathe(DOPPA, v)(x, y) + 1, on: 'cap', cell: 12 },
    ];
  },
  play: { open: 0, loop: 4, own(q: Now) { q.p.tug = q.C.tug ?? 1; }, base: { tug: 1 }, beats: [{ at: 0, in: 0.001, feel: 'soft', to: { tug: 1 } }], faces: { up: { xp: 'happy', gaze: [-0.5, 0.8], act: { mouth: 'smile' } } }, mood: [[0, 'up']], hands: [[[0, 'pinch']], [[0, 'open']]] },
};
void leaf;
