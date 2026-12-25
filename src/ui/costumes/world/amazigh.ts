// The Amazigh akhnif (outfit, man). One shape in plain black: a tall pointed hood, and under it a great cloak that the
// wind has caught, streaming out behind him like a sail while he leans into it. Deep red-brown wool with cream stripes
// woven across it near the hem; a cream djellaba under it with a brown cord down the front; two wool tassels on a cord at
// his throat; pointed saffron babouches.
// Its joke: the wind. He leans into it, proud and unbothered; a gust turns his hood inside out over his face; he walks on
// blind, pulls it back with great dignity, and the wind does it again.
// It arrives the way the wind does: he walks in against it from the side, cloak flying.
import { Egg, Lathe, curve, fill, inside, line, mass, oval, shift, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Piece } from '../kit/build';
import { type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const WOOL: Tone = { c: '#8E2F1E', sh: '#3E0E08', op: 0.5, hi: '#B4482E' }, CREAM: Tone = { c: '#F6E9CF', sh: '#B89A72', op: 0.36, hi: '#FFFFFF' };
const SAFF = '#F2A93B', INDIGO = '#2B2F6B', STRIPE = '#F3DEB4', CORD = '#5A2414', SOLE: Tone = { c: '#7A4A12', sh: '#3A1E06', op: 0.4 }, BABOUCHE: Tone = { c: '#F7B52A', sh: '#A0600E', op: 0.42, hi: '#FFD76A' };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 4;
/** Where the wind comes from: the left of the picture; it streams everything to the right. */
const WIND = 1;

/** The djellaba under it: straight, to the ankle. */
const DJ = new Lathe([[48, 26, 24], [60, 38, 34], [90, 44, 38], [140, 48, 42], [186, 51, 44], [193, 51, 44]]);
/** The cloak: wide from the shoulders, falling to the calf, open down the front. */
const CLOAK = new Lathe([[44, 30, 28], [54, 47, 42], [68, 60, 51], [90, 66, 55], [120, 72, 59], [150, 79, 62], [176, 85, 64], [184, 86, 64]]);
const CHEM = 182;
/** The hood: close round the face, then rising to a tall point that leans back a little. */
const HOOD = new Lathe([[-112, 0.5, 0.5, 6, -8], [-110, 14, 14, 5, -7], [-104, 27, 28, 4, -6], [-94, 38, 40, 3, -4], [-80, 49, 51, 1, -2], [-60, 57, 58, 0, -1], [-34, 63, 62], [0, 65, 61], [26, 61, 57], [44, 56, 51], [58, 52, 47], [70, 55, 48], [80, 60, 52]]);
const OPEN = oval(2, 6, 46, 48, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How he stands: leaning into the wind from the left, chin up, the near hand holding his hood's edge by the temple, the far
 *  arm back holding the cloak's edge out so it fills like a sail. */
const STANCE: Stance<SuitPose> = { deg: -12, pose: {
  still: true, xp: 'happy', post: { hip: 10, chest: -16, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-44, 74, 0], e: [-64, 108, 18], h: [-34, 104, 44] }, { s: [44, 74, 0], e: [70, 100, -8], h: [94, 112, -12] }],
  legs: [[[-14, 138, 0], [-12, 168, 10], [-12, 200, 14]], [[14, 138, 0], [24, 168, -4], [36, 200, -10]]], feet: [{ yaw: 6 }, { yaw: 14 }],
  head: { turn: -14, tilt: -8, gaze: [-0.5, -0.1] },
} };

const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[150, 14, 16], [170, 13, 15], [188, 12, 14], [198, 11.5, 13.5]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 150) / 48); return [y, a, b, d * 14 * (1 - k) + (X + d * 1) * k, Z * k] as [number, number, number, number, number]; }));

export const amazigh: Costume = {
  id: 'amazigh', who: { body: 0, skin: SKIN_I, hair: 1, beard: 2 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FC6C9', at: [0, 20], high: 440 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], CREAM, { dx: -6, dy: -3 }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    // ---- babouches: soft pointed saffron slippers, the toe a long point, the heel folded down
    const shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return k.foot(i, mass([new Egg(Pp(0, 208, 12), [12.5, 3.4, 27], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 204, 13), [12, 6.5, 26], -5, yd).outline(v)], BABOUCHE, { dx: -2, dy: -2 }));
    };
    // ---- the djellaba: cream, a brown cord down the front with little knots
    const knots = [62, 74, 86, 98, 110].map((y) => fill(DJ.decal(0, y, oval(0, 0, 2.6, 2.6, 14), v), CORD)).join('');
    const dj = mass([DJ.outline(v, 48, 192)], CREAM, { dx: -10, dy: -4, cast: [shade, DJ.fold([[-30, 130], [-34, 160], [-30, 188]], v, 4)], over: line(DJ.line([[0, 54], [0, 120]], v), CORD, 2.4) + knots });
    // ---- the cloak: red-brown wool, open down the front; cream stripes across it near the hem; streams out behind in the wind
    const front = 15, panel = (s: 1 | -1, y0: number, y1: number) => CLOAK.patch([[s * (front + (y0 - 50) * 0.1), y0], [s * (front + (y1 - 50) * 0.1), y1], [s * 178, y1], [s * 178, y0]], v);
    const band = (y0: number, y1: number, col: string) => fill(panel(1, y0, y1), col) + fill(panel(-1, y0, y1), col);
    let weave = band(140, 143, STRIPE) + band(146, 166, STRIPE) + band(169, 172, SAFF) + band(175, 178, STRIPE);
    // (diamonds in a row across the wide band, each with a dark-blue heart; zigzags in saffron above and below them)
    for (let t = -170; t <= 170; t += 17) { if (Math.abs(t) < front + 6) continue; const f = CLOAK.face(t, 156, v); if (f < 0.05) continue;
      weave += fill(CLOAK.decal(t, 156, [[0, -8], [6.5, 0], [0, 8], [-6.5, 0]], v), INDIGO) + fill(CLOAK.decal(t, 156, [[0, -3.4], [2.8, 0], [0, 3.4], [-2.8, 0]], v), SAFF); }
    const zz = (y: number) => { const p: P2[] = []; for (let t = -178; t <= 178; t += 6) p.push([t, y + ((Math.round((t + 178) / 6) % 2) ? 2.6 : -2.6)]); return [p.filter(([t]) => t > front + 2), p.filter(([t]) => t < -front - 2)].map((q) => line(CLOAK.line(q, v), WOOL.c, 2)).join(''); };
    weave += zz(149) + zz(163);
    const stripes = weave;
    const fringe = [1, -1].map((d) => { let q = ''; for (let t = front + 16; t < 176; t += 5) { if (CLOAK.face(d * t, CHEM, v) < 0) continue; const a = v.at(CLOAK.pt(d * t, CHEM)); q += `M${n(a[0])},${n(a[1] - 1)}l${n(-0.6)},7.5`; } return q ? line(q, STRIPE, 2.2) : ''; }).join('');
    const edgeL = CLOAK.line([[front, 50], [front + 13, CHEM]], v), edgeR = CLOAK.line([[-front, 50], [-(front + 13), CHEM]], v);
    const cloakFolds = [[60, 70, CHEM - 4, 10], [110, 66, CHEM - 4, 6], [-70, 72, CHEM - 4, -6]].map(([t, y0, y1, b]) => CLOAK.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
    const cloak = mass([panel(1, 46, CHEM), panel(-1, 46, CHEM)], WOOL, { dx: -12, dy: -5, cast: [shade, ...cloakFolds], over: stripes }) + line(edgeL, STRIPE, 6) + line(edgeR, STRIPE, 6) + line(edgeL, WOOL.sh, 1.6) + line(edgeR, WOOL.sh, 1.6) + fringe;
    // (the wind: what lies right of his middle streams out to the right, more towards the hem, and lifts)
    const wind = (_p: V3, x: number, y: number): V3 => { const s = Math.max(0, x * WIND + 18) / 100, h = Math.max(0, Math.min(1, (y - 50) / 130)); return [WIND * s ** 1.5 * 64 * (0.45 + 0.7 * h), -s * s * 34 * h + Math.sin(x / 16 + y / 26) * 5 * s * h, 0]; };
    // ---- the cord at his throat, two wool tassels hanging from it
    const tassel = (x: number) => { const top = v.at(CLOAK.pt(x, 60, 3)); return line(`M${n(top[0])},${n(top[1] - 10)}L${n(top[0] + x * 0.05)},${n(top[1] + 8)}`, CORD, 2.2) + `<circle cx="${n(top[0] + x * 0.05)}" cy="${n(top[1] + 12)}" r="5.4" fill="${STRIPE}"/><path d="M${n(top[0] + x * 0.05 - 4)},${n(top[1] + 15)}l-1,9h10l-1,-9z" fill="${STRIPE}"/><path d="M${n(top[0] + x * 0.05 - 4)},${n(top[1] + 18)}h8" stroke="${CORD}" stroke-width="1.4"/>`; };
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: CORD, w: [10.5, 13], long: 10 });
    const W: [number, number, number] = [14.5, 13, 11.5];
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, CREAM), cuff(i)];
    return [
      ...k.floor({ rx: 70 }),
      leg(far), shoe(far), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), COSTUME_KIT.skin[SKIN_I][0]), on: 'neck', cell: 40 },
      { name: 'djellaba', svg: dj, on: F.robe(0.25), deep: deepLathe(DJ, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'cloak', svg: cloak, on: F.robe(0.15), deep: (x: number, y: number) => deepLathe(CLOAK, v)(x, y) + 1, cell: 8, morph: [{ by: 'wind', d: wind }] },
      { name: 'tassels', svg: tassel(-14) + tassel(10), on: (p: V3) => F.trunk(p[1]), deep: () => v.z([0, 0, 60]) + 4, cell: 20 },
      ...arm(far),
      HEAD,
      ...arm(near),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".3"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#2A0804"/></g>`;
    const folds = [[[-70, -30], [-66, 10], [-50, 42], [-18, 58]], [[60, 30], [44, 46], [22, 56]], [[0, -120], [-6, -96], [-14, -70]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const cloth2 = HOOD.outline(v, undefined, (th: number) => 70 + 12 * Math.cos((th * Math.PI) / 180));
    // the tip: soft wool flopping over the back of the crown and trailing out behind in the wind, a tassel swinging from its end
    const P: P2[] = [[8, -104], [26, -112], [46, -114], [66, -108], [84, -98], [98, -86]], Wd = [17, 15, 12, 9, 6.5, 4.5];
    const L: P2[] = [], Rr: P2[] = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * Wd[i], p[1] + ny * Wd[i]]); Rr.push([p[0] - nx * Wd[i], p[1] - ny * Wd[i]]); });
    const end = P[P.length - 1], tail = curve([...L, [end[0] + 5, end[1] + 3], ...Rr.reverse()], true);
    const tasselArt = line(`M${end[0] + 2},${end[1] + 2}l3,9`, CORD, 2.2) + `<circle cx="${end[0] + 5}" cy="${end[1] + 13}" r="5" fill="${STRIPE}"/><path d="M${end[0] + 1},${end[1] + 15}l-1.5,11h11l-1.5,-11z" fill="${STRIPE}"/><path d="M${end[0] + 1},${end[1] + 19}h8" stroke="${CORD}" stroke-width="1.3"/>`;
    return [
      { name: 'tail', svg: mass([tail], WOOL, { dx: -4, dy: -5 }) + line(curve(P.slice(1, -1), false), WOOL.sh, 2) + tasselArt, deep: () => v.z([0, 0, -40]), on: 'head', cell: 9 },
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#3A0E06'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth2], WOOL, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: '' }) + (shows ? line(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y, 1.5); return [v.x(p), y] as P2; }), true), STRIPE, 4) : ''), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: 0, loop: 4, base: { wind: 1 }, beats: [{ at: 0, in: 0.001, feel: 'soft', to: {} }],
    faces: { up: { xp: 'happy', gaze: [-0.4, -0.15], act: { mouth: 'cheer', lids: { l: [0.05, 0.05], r: [0.05, 0.05] } } } },
    mood: [[0, 'up']], hands: [[[0, 'fist']], [[0, 'fist']]],
    own(q) { q.p.wind = q.C.wind ?? 1; },
  },
};
