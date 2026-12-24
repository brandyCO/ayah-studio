// The Malay baju Melayu (outfit, man). One shape in plain black: a tall slim upright man, a stiff folded tanjak on his head
// whose peak rises up and back like a fin, a short wrapped samping flaring at his hips over straight trousers, one hand up
// at the tanjak's peak, the other on his hip. Emerald silk; the samping and the tanjak of one maroon songket woven with gold.
// He is precise: everything about him is folded just so, heels together, chin up. He is the only clean-shaven man in the set.
// It arrives the way a tanjak is made: a flat square of songket folds itself in three snaps, and he is under it.
// Its joke: the last fold of the peak will not stay; he pinches it straight, it springs back; one exact tap, and it stays.
import { Egg, Lathe, View, fill, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import type { V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Piece } from '../kit/build';
import { footAt, bareDeep, bareFace, clothCuff } from '../kit/parts';
import type { Stance, SuitPose } from '../kit/frame';

const SILK: Tone = { c: '#13926B', sh: '#04473A', op: 0.5, hi: '#3FC293' }, TROUSER: Tone = { c: '#0F7A5B', sh: '#033A30', op: 0.5, hi: '#2FA47D' };
const SONGKET: Tone = { c: '#8E1D3A', sh: '#3E0618', op: 0.52, hi: '#B83656' }, FOLD: Tone = { c: '#6E1430', sh: '#300414', op: 0.5 }, GOLD = '#F4C14C', GOLD_SH = '#A8701C';
const LEATHER: Tone = { c: '#5A2E1C', sh: '#24100A', op: 0.45 }, SOLE: Tone = { c: '#2E160C', sh: '#120604', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The baju: narrow at the shoulders, straight down; only its top shows above the samping. */
const BAJU = new Lathe([[46, 23, 21], [56, 34, 29], [70, 40, 34], [90, 39, 33], [110, 37, 31], [126, 39, 33], [140, 41, 35]]);
/** The samping: wrapped tight at the waist, flaring a little, short: it ends above the knee. */
const SAMPING = new Lathe([[112, 38, 32], [120, 40, 34], [134, 43, 36], [148, 46, 38], [158, 48, 40], [162, 47, 39]]);
const DEG = 20;

/** How he stands: very straight, heels together and toes out, chest up, chin a little high; his right hand up at the peak
 *  of the tanjak, pinching it; his left on his hip. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -9, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-30, 82, 0], e: [-80, 50, 8], h: [-66, -10, 14] }, { s: [30, 82, 0], e: [80, 100, -8], h: [54, 120, 2], ang: 3.0 }],
  legs: [[[-13, 138, 2], [-15, 168, 6], [-15, 199, 8]], [[13, 138, 0], [15, 168, 4], [15, 199, 2]]], feet: [{ yaw: 40 }, { yaw: 18 }],
  head: { turn: 10, tilt: -5, gaze: [0.3, -0.2] },
} };

/** A narrow trouser leg, hip to ankle, `X` its ankle. */
const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[116, 12, 18], [130, 18, 21], [148, 15.5, 18], [168, 14, 16.5], [186, 13, 15], [199, 12.5, 14]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 116) / 83); return [y, a, b, d * 13 * (1 - k) + (X + d * 3) * k, Z * k] as [number, number, number, number, number]; }));

/** The tanjak, in the head's own place: a stiff band round the crown, and its peak folded up out of the front like a fin,
 *  three facets each a shade of its own, gold songket lines along the folds. */
function tanjak(v: View) {
  const C = new Lathe([[-70, 0, 0, 0, -2], [-69, 34, 38, 0, -2], [-66, 50, 56, 0, -2], [-60, 56, 63, 0, -2], [-50, 58, 65, 0, -2], [-42, 58, 65, 0, -2], [-34, 57, 64, 0, -2]]);
  const out = C.outline(v), P = (p: P3) => v.at(p);
  // (the folds: one stiff square of songket folded into broad, sharp, overlapping pleats standing round the front of the band,
  //  each rising higher than the one before towards his left, the last growing into the peak: up and leaning back. The
  //  back ones first, each fold's leading edge in gold, the tallest two banded with songket gold)
  const rim = (a: number, y = -60): P3 => { const r = (a * Math.PI) / 180; return [58 * Math.sin(r), y, 64 * Math.cos(r)]; };
  const folds: { a0: number; a1: number; top: P3; tone: Tone; bands: number; belly?: number }[] = [
    { a0: -25, a1: 95, top: [40, -148, 10], tone: SONGKET, bands: 2, belly: 16 },
    { a0: -55, a1: 70, top: [16, -112, 30], tone: FOLD, bands: 2 },
    { a0: -80, a1: 55, top: [-8, -96, 36], tone: SONGKET, bands: 1 },
    { a0: -120, a1: 15, top: [-32, -84, 32], tone: FOLD, bands: 0 },
  ];
  const lerp = (A: P2, B: P2, t: number): P2 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  let peak = '', front = '';
  for (const fo of folds) {
    const A = P(rim(fo.a0)), B = P(rim(fo.a1)), X = P(fo.top), M = P(rim((fo.a0 + fo.a1) / 2, -56));
    // (a stiff fold: straight edges, its foot following the band's curve, the edge in front a touch hollow)
    const hollow = lerp(lerp(A, X, 0.5), M, 0.08), bm = lerp(B, X, 0.5), bl = Math.hypot(X[0] - B[0], X[1] - B[1]) || 1, belly: P2 = [bm[0] + ((X[1] - B[1]) / bl) * -(fo.belly ?? 0), bm[1] + ((B[0] - X[0]) / bl) * -(fo.belly ?? 0)], shape = fo.belly ? `M${n(A[0])},${n(A[1])}L${n(hollow[0])},${n(hollow[1])}L${n(X[0])},${n(X[1])}Q${n(belly[0])},${n(belly[1])} ${n(B[0])},${n(B[1])}L${n(M[0])},${n(M[1])}Z` : poly([A, hollow, X, B, M]);
    let over = line(poly([A, hollow, X], false), GOLD, 3);
    for (let j = 0; j < fo.bands; j++) { const t0 = 0.34 + j * 0.26, t1 = t0 + 0.06; const R = (t: number): P2 => fo.belly ? [(1 - t) ** 2 * B[0] + 2 * t * (1 - t) * belly[0] + t * t * X[0], (1 - t) ** 2 * B[1] + 2 * t * (1 - t) * belly[1] + t * t * X[1]] : lerp(B, X, t); over += fill(poly([lerp(A, X, t0), R(t0), R(t1), lerp(A, X, t1)]), fo.tone === SONGKET ? GOLD : GOLD_SH); }
    peak += mass([shape], fo.tone, { dx: -3, dy: -2, over });
    front += shape;
  }
  // (the band: a gold border at its lower edge, a row of small gold diamonds above it)
  const ring = line(C.ring(() => -38, v), GOLD, 3.4), dots = Array.from({ length: 16 }, (_, i) => i * 22.5).filter((t) => C.face(t, -50, v) > 0.25).map((t) => fill(C.decal(t, -50, [[0, -3.6], [3, 0], [0, 3.6], [-3, 0]], v), GOLD)).join('');
  const knot = mass([poly(oval(P([40, -58, -42])[0], P([40, -58, -42])[1], 13, 8, 24, -30))], FOLD, { dx: -2, dy: -2 });
  const svg = knot + mass([out], SONGKET, { dx: -6, dy: -5, over: dots + ring }) + peak;
  return { svg, out: out + front };
}

/** A grown man's brows: two thick level strokes of his hair's colour above the eyes, wherever the turned head has them
 *  (figure.ts: each eye round (±19.5, -2), its top at -23.6), a little heavier at the nose. */
function browed(art: string): string {
  const E = [...art.matchAll(/translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+) 1\) translate\((-?[\d.]+) -?[\d.]+\)"><g class="fg-eyes/g)];
  let b = '';
  for (const e of E) {
    const d = -Math.sign(+e[3]) || 1, X = (x: number) => +e[1] + +e[2] * (x + +e[3]), cx = d * 19.5;
    const inn = X(cx - d * 15), out = X(cx + d * 17), mid = X(cx + d * 2);
    b += `<path d="M${n(inn)},${n(-30.5)}Q${n(mid)},${n(-37)} ${n(out)},${n(-32.5)}L${n(out)},${n(-29.8)}Q${n(mid)},${n(-32.6)} ${n(inn)},${n(-25.8)}Z" fill="#2A1A12"/>`;
  }
  return art + b;
}
/** The face a little longer and its jaw squarer: everything below the eyes eased down, the lower cheeks out. */
const GROWN = { by: 'grown', d: (_: V3, x: number, y: number): V3 => { const lo = Math.max(0, Math.min(1, (y - 18) / 40)); return [x * 0.07 * lo * (1 - lo) * 4, 7 * lo, 0]; } };

export const malay: Costume = {
  id: 'malay', who: { body: 0, skin: SKIN_I, hair: 1, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F4C9F0', at: [0, 40], high: 520 },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -40, 0])[0] } }; },
  body(f, F, k) {
    const v = F.view, H = F.pose, legs = H.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    // ---- trousers: two straight emerald tubes
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], TROUSER, { dx: -8, dy: -4, cast: [L[i].fold([[(i ? 1 : -1) * 20, 172], [(i ? 1 : -1) * 26, 186], [(i ? 1 : -1) * 18, 198]], v, 4)] }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    // ---- capal: open leather sandals, a strap over the instep
    const shoe = (i: 0 | 1): Piece => {
      const a = legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), Q = footAt([a[0], a[1], a[2]], yaw, F.stance.ball ?? 17);
      const sole = new Egg(Q(0, 209, 10), [15, 2.6, 27], 0, yaw), foot = new Egg(Q(0, 205, 9), [11.5, 4.8, 24], -4, yaw), strap = new Egg(Q(0, 203.4, 12), [12.4, 3, 5], -6, yaw);
      return k.foot(i, mass([sole.outline(v)], SOLE, { dx: -3, dy: -1 }) + mass([foot.outline(v)], SKIN, { dx: -3, dy: -3 }) + mass([strap.outline(v)], LEATHER, { dx: -2, dy: -2 }));
    };
    // ---- the baju: emerald, the stand-up collar with a gold edge, five gold buttons down the opening
    const placket: P2[] = [[-2, 54], [-2, 104]], buttons = [60, 70, 80, 90, 100].map((y) => fill(BAJU.decal(-2, y, oval(0, 0, 3.4, 3.4, 16), v), GOLD) + fill(BAJU.decal(-2.8, y - 0.8, oval(0, 0, 1.3, 1.3, 10), v), '#FFF0BE')).join('');
    const collar = new Lathe([[42, 21, 20], [53, 23, 22]]).outline(v), baju = mass([BAJU.outline(v, 46, 140)], SILK, { dx: -12, dy: -5, cast: [shade, BAJU.fold([[-50, 70], [-56, 90], [-52, 108]], v, 5)], over: line(BAJU.line(placket, v), SILK.sh, 2.4) + buttons });
    const coll = mass([collar], SILK, { dx: -3, dy: 0, over: line(new Lathe([[42, 21, 20], [53, 23, 22]]).ring(() => 43, v), GOLD, 2.6) });
    // ---- the samping: maroon songket, a wide gold band at its hem, small gold lozenges, the wrap's edge slanting down the front
    const bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
    let loz = ''; for (const [y, m, o] of [[124, 12, 0], [137, 13, 0.5]] as [number, number, number][]) for (let i = 0; i < m; i++) { const t = (i + o) * (360 / m); if (SAMPING.face(t, y, v) > 0.3) loz += fill(SAMPING.decal(t, y, [[0, -4.4], [3.2, 0], [0, 4.4], [-3.2, 0]], v), GOLD); }
    const hem = SAMPING.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 151]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, 159.5])], v);
    const wrapEdge = SAMPING.line(soften([[-30, 114], [-26, 130], [-20, 146], [-18, 151]], 6), v);
    const samp = mass([SAMPING.outline(v, bow(112, 1.5), bow(162, 2))], SONGKET, { dx: -10, dy: -4, cast: [SAMPING.fold([[30, 120], [36, 140], [34, 158]], v, 5), SAMPING.fold([[-66, 122], [-72, 142], [-70, 158]], v, 5)], over: loz + mass([hem], { c: GOLD, sh: GOLD_SH, op: 0.4 }, { dx: -1, dy: -1 }) + line(wrapEdge, GOLD, 3) + line(SAMPING.ring(bow(112.5, 1.5), v), GOLD, 3.2) });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: SILK, trim: GOLD, w: [10, 12.5], long: 9 });
    const W: [number, number, number] = [14, 12.5, 11];
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, SILK), cuff(i)];
    return [
      ...k.floor({ rx: 60 }),
      ...arm(far),
      leg(far), shoe(far), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[36, 17, 17], [56, 19, 18]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'baju', svg: baju, on: (p: V3) => F.trunk(p[1]), deep: deepLathe(BAJU, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'samping', svg: samp, on: F.robe(0.3), deep: deepLathe(SAMPING, v), cell: 8 },
      { name: 'collar', svg: coll, on: 'neck', cell: 40 },
      HEAD,
      ...arm(near),
    ];
  },
  head(f, v) {
    const T = tanjak(v), under = fill(shift(T.out, 2, 7), '#3A0A18', ' fill-opacity=".28"');
    return [
      { name: 'face', svg: (q) => browed(bareFace(f, v, q, under)), deep: bareDeep(v), on: 'head', cell: 9, morph: [GROWN] },
      { name: 'tanjak', svg: T.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
    ];
  },
  play: {
    loop: 3.2, beats: [] as Move[], base: { grown: 1 },
    faces: { proud: { xp: 'happy', gaze: [0.3, -0.2], act: { mouth: 'smile', lids: { l: [0.28, 0.2], r: [0.28, 0.2] } } } },
    mood: [[0, 'proud']],
    hands: [[[0, 'pinch']], [[0, 'hip']]],
  },
};
void deepEgg; void leaf;
