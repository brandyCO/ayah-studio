// IDEA B, take 2 (25 Dec): a wau bulan as big as he is stands behind his shoulder and pulls him; his shape at 48 px.
// The Malay baju Melayu (outfit, man). One shape in plain black: a tall slim upright man, a stiff folded tanjak on his head
// whose peak rises up and back like a fin, a short wrapped samping flaring at his hips over straight trousers, one hand up
// at the tanjak's peak, the other on his hip. Emerald silk; the samping and the tanjak of one maroon songket woven with gold.
// He is precise: everything about him is folded just so, heels together, chin up. He is the only clean-shaven man in the set.
// It arrives the way a tanjak is made: a flat square of songket folds itself in three snaps, and he is under it.
// Its joke: the last fold of the peak will not stay; he pinches it straight, it springs back; one exact tap, and it stays.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { footAt, bareDeep, bareFace, clothCuff } from '../kit/parts';
import { grown, mul, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { lit, turned as shadeOf } from '../kit/stuff';
import { legPiece } from './footSide';

const SILK: Tone = { c: '#13926B', sh: '#04473A', op: 0.5, hi: '#3FC293', ink: '#03362B' } as Tone, TROUSER: Tone = { c: '#0F7A5B', sh: '#033A30', op: 0.5, hi: '#2FA47D' };
const SONGKET: Tone = { c: '#6A0F2C', sh: '#2A030F', op: 0.52, hi: '#94264A', ink: '#22020C' } as Tone, FOLD: Tone = { c: '#520A22', sh: '#22020C', op: 0.5 }, GOLD = '#F4C14C', GOLD_SH = '#A8701C';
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
  arms: [{ s: [-30, 82, 0], e: [-70, 100, 14], h: [-92, 76, 34], ang: 3.0 }, { s: [30, 82, 0], e: [84, 60, 6], h: [118, 22, 12], ang: 3.0 }],
  legs: [[[-13, 138, 2], [-22, 166, 10], [-26, 194, 16]], [[13, 138, 0], [20, 168, 4], [26, 199, 2]]], feet: [{ yaw: 80 }, { yaw: -80 }],
  head: { turn: -14, tilt: -5, gaze: [-0.6, -0.2] },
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
    { a0: -25, a1: 95, top: [34, -112, 14], tone: SONGKET, bands: 1, belly: 10 },
    { a0: -55, a1: 70, top: [12, -94, 30], tone: FOLD, bands: 0 },
        { a0: -120, a1: 15, top: [-32, -84, 32], tone: FOLD, bands: 0 },
  ];
  const lerp = (A: P2, B: P2, t: number): P2 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  let peak = '', top = '', front = '', box: [number, number, number, number] = [0, 0, 1, 1];
  for (const fo of folds) {
    const A = P(rim(fo.a0)), B = P(rim(fo.a1)), X = P(fo.top), M = P(rim((fo.a0 + fo.a1) / 2, -56));
    // (a stiff fold: straight edges, its foot following the band's curve, the edge in front a touch hollow)
    const hollow = lerp(lerp(A, X, 0.5), M, 0.08), bm = lerp(B, X, 0.5), bl = Math.hypot(X[0] - B[0], X[1] - B[1]) || 1, belly: P2 = [bm[0] + ((X[1] - B[1]) / bl) * -(fo.belly ?? 0), bm[1] + ((B[0] - X[0]) / bl) * -(fo.belly ?? 0)], shape = fo.belly ? `M${n(A[0])},${n(A[1])}L${n(hollow[0])},${n(hollow[1])}L${n(X[0])},${n(X[1])}Q${n(belly[0])},${n(belly[1])} ${n(B[0])},${n(B[1])}L${n(M[0])},${n(M[1])}Z` : poly([A, hollow, X, B, M]);
    let over = line(poly([A, hollow, X], false), GOLD, 3);
    for (let j = 0; j < fo.bands; j++) { const t0 = 0.34 + j * 0.26, t1 = t0 + 0.06; const R = (t: number): P2 => fo.belly ? [(1 - t) ** 2 * B[0] + 2 * t * (1 - t) * belly[0] + t * t * X[0], (1 - t) ** 2 * B[1] + 2 * t * (1 - t) * belly[1] + t * t * X[1]] : lerp(B, X, t); over += fill(poly([lerp(A, X, t0), R(t0), R(t1), lerp(A, X, t1)]), fo.tone === SONGKET ? GOLD : GOLD_SH); }
    const art = mass([shape], fo.tone, { dx: -3, dy: -2, over }); if (fo === folds[0]) { top = art; box = [Math.min(A[0], B[0], X[0], belly[0]) - 8, X[1] - 8, Math.max(A[0], B[0], X[0], belly[0]) - Math.min(A[0], B[0], X[0], belly[0]) + 16, Math.max(A[1], B[1], M[1]) - X[1] + 14]; } else peak += art;
    front += shape;
  }
  // (the band: a gold border at its lower edge, a row of small gold diamonds above it)
  const ring = line(C.ring(() => -38, v), GOLD, 3.4), dots = Array.from({ length: 16 }, (_, i) => i * 22.5).filter((t) => C.face(t, -50, v) > 0.25).map((t) => fill(C.decal(t, -50, [[0, -3.6], [3, 0], [0, 3.6], [-3, 0]], v), GOLD)).join('');
  const knot = mass([poly(oval(P([40, -58, -42])[0], P([40, -58, -42])[1], 13, 8, 24, -30))], FOLD, { dx: -2, dy: -2 });
  const svg = knot + mass([out], SONGKET, { dx: -6, dy: -5, over: dots + ring }) + peak;
  return { svg, top, box, hinge: P(HINGE), out: out + front };
}
/** Where the peak is hinged: the foot of its last fold, towards his left (the head's own place). */
const HINGE: P3 = [34, -66, 22];

/** The square of songket of the opening, in its four states, drawn round `CL` (the picture's own place): flat; folded once
 *  corner to corner; folded again and standing; folded into a tanjak. */
const CL: P2 = [0, -60];
function clothArt(k: number): string {
  const D = (pts: P2[]): P2[] => pts.map(([x, y]) => [CL[0] + x, CL[1] + y]), G = (pts: P2[]) => poly(D(pts));
  const loz = (x: number, y: number, r: number) => fill(G([[x, y - r], [x + r * 0.7, y], [x, y + r], [x - r * 0.7, y]]), GOLD);
  if (k === 0) {
    const sq: P2[] = [[0, -44], [78, 0], [0, 44], [-78, 0]], inn: P2[] = [[0, -34], [60, 0], [0, 34], [-60, 0]];
    return mass([G(sq)], SONGKET, { dx: -4, dy: -4, over: line(G(inn), GOLD, 3.4) + loz(0, 0, 10) + loz(-30, 0, 5) + loz(30, 0, 5) + loz(0, -18, 5) + loz(0, 18, 5) });
  }
  if (k === 1) {
    const tri: P2[] = [[-80, 8], [80, 8], [0, -40]];
    return mass([G(tri)], SONGKET, { dx: -4, dy: -3, over: line(G([[-60, 1], [60, 1]]), GOLD, 3.2) + loz(0, -12, 8) + loz(-28, -2, 4.5) + loz(28, -2, 4.5) }) + mass([G([[-80, 8], [80, 8], [72, 14], [-72, 14]])], FOLD, { dx: -1, dy: -1 });
  }
  if (k === 2) {
    const fin: P2[] = [[-50, 24], [52, 24], [18, -74]];
    return mass([G(fin)], SONGKET, { dx: -3, dy: -2, over: line(G([[-50, 24], [18, -74]]), GOLD, 3) + fill(G([[-30, -4], [36, -4], [32, 4], [-34, 4]]), GOLD) + fill(G([[-16, -34], [26, -34], [23, -28], [-18, -28]]), GOLD) }) + mass([G([[2, 24], [52, 24], [18, -74]])], FOLD, { dx: -1, dy: -1 });
  }
  const band = G(soften([[-52, 6], [52, 6], [54, 34], [-54, 34]], 4));
  return mass([G([[-6, 8], [62, 8], [44, -92]])], SONGKET, { dx: -3, dy: -2, over: fill(G([[2, -20], [56, -20], [54, -13], [4, -13]]), GOLD) }) + mass([G([[-34, 8], [30, 8], [10, -46]])], FOLD, { dx: -2, dy: -2, over: line(G([[-34, 8], [10, -46]]), GOLD, 3) }) + mass([G([[-56, 8], [-2, 8], [-30, -26]])], SONGKET, { dx: -2, dy: -2, over: line(G([[-56, 8], [-30, -26]]), GOLD, 3) }) + mass([band], SONGKET, { dx: -4, dy: -3, over: line(G([[-54, 30], [54, 30]]), GOLD, 3) + loz(-26, 19, 4) + loz(0, 19, 4) + loz(26, 19, 4) });
}

/** A grown man's brows: two thick level strokes of his hair's colour above the eyes, wherever the turned head has them
 *  (figure.ts: each eye round (±19.5, -2), its top at -23.6), a little heavier at the nose. */
function browed(art: string): string {
  const E = [...art.matchAll(/translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+) 1\) translate\((-?[\d.]+) -?[\d.]+\)"><g class="fg-eyes/g)];
  let b = '';
  for (const e of E) {
    const d = -Math.sign(+e[3]) || 1, X = (x: number) => +e[1] + +e[2] * (x + +e[3]), cx = d * 19.5;
    const inn = X(cx - d * 15), out = X(cx + d * 17), mid = X(cx + d * 2);
    b += `<path d="M${n(inn)},${n(-37)}Q${n(mid)},${n(-45)} ${n(out)},${n(-39)}L${n(out)},${n(-36.6)}Q${n(mid)},${n(-41.4)} ${n(inn)},${n(-34.4)}Z" fill="#2A1A12"/>`;
  }
  return art + b;
}
/** The face a little longer and its jaw squarer: everything below the eyes eased down, the lower cheeks out. */
const GROWN = { by: 'grown', d: (_: V3, x: number, y: number): V3 => { const lo = Math.max(0, Math.min(1, (y - 18) / 40)); return [x * 0.07 * lo * (1 - lo) * 4, 7 * lo, 0]; } };

// ---- the acting
const LOOP = 5.6, O = 2.5;
const T = { fall: 0.6, s1: 0.8, s2: 1.05, s3: 1.3, drop: 1.5, land: 1.6, up: 1.8, home: 2.15, admire: O + 0.25, flop: O + 0.85, reach: O + 1.5, push: O + 1.85, let: O + 2.15, flop2: O + 2.5, eye: O + 3.05, tap: O + 3.55, done: O + 3.8, back: O + 4.8 };
/** Before: chin up, watching the square above him, his right hand raised beside his head to conduct the folds. */
const WAIT: Pose = { a0: 198, b0: 258, f0: 40, w0: -10, hp: 14, hy: -4, hh: -4, tall: 1.03, py: -3 };
/** The peak has dropped: everything about him lifts, hands too. */
const SHOCK: Pose = { a0: 196, b0: 214, f0: 44, w0: 10, px: -10, x0: -30, x1: -4, hp: 10, hr: -6, hy: -14, hh: -6, tall: 1.07, py: -8, press: -0.03, bend: -5, bend2: -6, a1: -10, b1: 300, f1: 40, s1: -8, roll: -2, heel0: 10, heel1: 10 };
/** Reaching up with his left hand to the drooping tip. */
/** His near arm hangs low, out to the side: clear of the hat and of the lap. */
const LOW0: Pose = { a0: 172, b0: 56, u0: 58, f0: 26, w0: 0, s0: 2 };
const PINCH: Pose = { ...LOW0, px: 0, x0: 0, x1: 0, a1: -30, b1: 286, u1: 54, f1: 46, s1: -10, hy: -8, hr: 6, hp: 4, tall: 1.03, py: -3, roll: 2, heel0: 0, heel1: 0 };
const PUSHED: Pose = { a1: -58, b1: 264, u1: 54, f1: 47, s1: -14, hy: -4, hr: 2, hp: 8, tall: 1.06, py: -6 };
/** Bigger: it has done it again. */
const SHOCK2: Pose = { px: -18, x0: -24, x1: -16, hp: 14, hr: -10, hy: -18, hh: -8, tall: 1.1, py: -12, press: -0.04, bend: -7, bend2: -8, a1: 10, b1: 330, f1: 42, s1: -10, a0: 204, b0: 220, f0: 44, roll: -3, heel0: 16, heel1: 16 };
/** He looks at it sideways, eyes narrow: one exact tap. */
const EYE: Pose = { ...LOW0, px: 0, x0: 0, x1: 0, hy: -22, hr: 10, hp: 2, hh: 2, tall: 1, py: 0, a1: -24, b1: 266, u1: 54, f1: 46, s1: -6, roll: 3, heel0: 0, heel1: 0, press: 0, bend: 0, bend2: 0 };
const TAP: Pose = { a1: -36, b1: 250, u1: 56, f1: 47 };
const LAUGH: Pose = { a1: 17, b1: 137, u1: 56, f1: 31, w1: 0, hp: 12, hr: -6, hy: 4, hh: -4, roll: -2, bend: -3, tall: 1.02 };
const PROUD: Pose = { hp: 10, hr: -4, hy: 8, hh: -4, tall: 1.05, py: -5, bend: -4, bend2: -5, roll: 0 };
const beats: Move[] = [
  // ---- the opening: bowed, waiting; the songket square comes down and folds itself in three snaps; a tanjak lands on him
  { at: 0, in: 0.001, feel: 'soft', to: WAIT },
  // each snap: the hand draws in and closes, rises on the toes; then flicks open as he drops; the cloth answers a moment later
  ...[T.s1, T.s2, T.s3].flatMap((at, i): Move[] => [
    { at: at - 0.2, in: 0.12, feel: 'soft', to: { b0: 280, w0: -40, f0: 36, heel0: 12, heel1: 12, py: -7, tall: 1.05, hp: 15 + i * 2 } },
    { at: at - 0.06, in: 0.06, feel: 'snap', to: { b0: 236, w0: 28, f0: 44, heel0: 0, heel1: 0, py: 2, tall: 1.0, hp: 12 } },
    { at: at + 0.04, in: 0.12, feel: 'soft', to: { b0: 256, w0: 0, f0: 40, py: -3, tall: 1.03 } }]),
  { at: T.drop - 0.04, in: 0.1, feel: 'soft', to: { hp: 4, a0: 212, b0: 283, f0: 36, w0: 0 } },
  { at: T.land, in: 0.07, feel: 'snap', to: { press: 0.14, py: 16, tall: 0.9, hp: -12, bend: 5 } },
  { at: T.up, in: 0.2, feel: 'pop', to: 'rest', lag: leads(0, 0.02, 0.03) },
  { at: T.up + 0.01, in: 0.2, feel: 'pop', to: { press: -0.03, py: -8, tall: 1.07, hp: 10, hh: -4, heel0: 8, heel1: 8, a0: 250, b0: 290, f0: 46 }, lag: leads(0, 0.02, 0.03) },
  { at: T.home, in: 0.34, feel: 'pop', to: 'rest', lag: leads(0.03, 0, 0.04) },
  // ---- the round: the peak will not stay
  { at: T.admire, in: 0.4, feel: 'soft', to: { hp: 8, hy: 6, tall: 1.03, py: -3 } },
  { at: T.flop + 0.06, in: 0.16, feel: 'snap', to: { ...SHOCK, y0: -14 }, lag: leads(0, 0.02, 0.04) },
  { at: T.flop + 0.2, in: 0.1, feel: 'snap', to: { y0: 0 } },
  { at: T.reach - 0.2, in: 0.3, feel: 'soft', to: LOW0 },
  { at: T.reach, in: 0.34, feel: 'soft', to: PINCH, lag: leads(0.04, 0, 0) },
  { at: T.push, in: 0.12, feel: 'soft', to: { a1: -40, b1: 276 } },
  { at: T.push + 0.12, in: 0.14, feel: 'soft', to: PUSHED },
  { at: T.push + 0.3, in: 0.1, feel: 'snap', to: { w1: 24 } },
  { at: T.push + 0.4, in: 0.14, feel: 'soft', to: { w1: 0 } },
  { at: T.let, in: 0.3, feel: 'soft', to: { a1: -6, b1: 290, f1: 44, hp: 6, hy: 0, hr: 0, tall: 1.04 } },
  { at: T.flop2 + 0.05, in: 0.14, feel: 'snap', to: SHOCK2, lag: leads(0, 0.02, 0.03) },
  { at: T.eye, in: 0.38, feel: 'soft', to: EYE, lag: leads(0.05, 0, 0.02) },
  { at: T.tap - 0.16, in: 0.12, feel: 'soft', to: { a1: -22, b1: 272, hr: 12 } },
  { at: T.tap, in: 0.05, feel: 'snap', to: TAP },
  { at: T.tap + 0.08, in: 0.12, feel: 'soft', to: { a1: -24, b1: 266 } },
  // the laugh: his arm comes down, he bounces twice
  { at: T.tap + 0.2, in: 0.2, feel: 'pop', to: { ...LAUGH, py: 6, press: 0.05 } },
  { at: T.tap + 0.4, in: 0.12, feel: 'pop', to: { py: -6, press: -0.02, heel0: 8, heel1: 8 } },
  { at: T.tap + 0.54, in: 0.12, feel: 'soft', to: { py: 4, press: 0.04, heel0: 0, heel1: 0 } },
  { at: T.tap + 0.68, in: 0.12, feel: 'pop', to: { py: -4, press: -0.01, heel0: 6, heel1: 6 } },
  { at: T.done + 0.1, in: 0.4, feel: 'pop', to: 'rest', lag: leads(0.05, 0, 0.06) },
  { at: T.done + 0.11, in: 0.4, feel: 'pop', to: PROUD, lag: leads(0.05, 0, 0) },
  { at: T.back, in: 0.5, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.04) },
];
/** How far the peak has dropped (degrees), over time: it falls with a bounce; pushed up; falls again; the tap snaps it home. */
function flopAt(t: number): number {
  const drop = (t0: number) => { const u = t - t0; if (u <= 0) return 0; return 118 * (1 - Math.exp(-u * 9) * Math.cos(u * 22)); };
  if (t < T.push) return drop(T.flop);
  if (t < T.push + 0.24) { const u = (t - T.push) / 0.24; return drop(T.flop) * (1 - u * u * (3 - 2 * u)); }
  if (t < T.flop2) return 0;
  if (t < T.tap + 0.04) return drop(T.flop2);
  const u = t - T.tap - 0.04; return 150 * Math.exp(-u * 30) * Math.cos(u * 16) * (u < 0.06 ? 1 : 0) + -9 * Math.exp(-u * 7) * Math.sin(u * 26);
}


/** The wau bulan, as big as he is, standing behind his right shoulder and leaning into the wind: ONE solid outline
 *  (wide wings, a narrow waist, the crescent below, a round head on top), one spine, a few large shapes of our own floral
 *  pattern inside, a fringe of tassels under the crescent. Its line runs down to his hand. In the picture's own place. */
/** The kite's place: its own drawing turned and grown into the picture. */
const KT = { x: -150, y: -150, rot: -16, k: 1.12 };
const kpt = (x: number, y: number): P2 => { const r = (KT.rot * Math.PI) / 180; return [KT.x + (x * Math.cos(r) - y * Math.sin(r)) * KT.k, KT.y + (x * Math.sin(r) + y * Math.cos(r)) * KT.k]; };
/** His fist, where the line ends. */
const FIST: P2 = [-42, 14]; void FIST;
/** A wau bulan: the paper bowed between its ribs, lit from the upper left (the right of the spine in shade), cut-paper leaves and
 *  tendrils in the wings and the crescent, an ink line round it, long tassels blown the way his samping blows. */
function kiteArt(only?: 'tassels'): string {
  const RED = '#EE4A3C', RED_SH = '#8E1A1C', RED_HI = '#FF8A6A', TEAL = '#1C9A8C', TEAL_SH = '#0E5E58', CREAM = '#FFF0D2', INK = '#4A1410';
  const D = 'M0,-50Q62,-84 122,-44Q96,-16 36,-8Q18,8 20,28Q22,40 16,44Q62,52 104,16Q90,132 0,134Q-90,132 -104,16Q-62,52 -16,44Q-22,40 -20,28Q-18,8 -36,-8Q-96,-16 -122,-44Q-62,-84 0,-50Z';
  const head = poly(oval(0, -66, 22, 20, 36));
  // (a cut-paper vine: a curling stem with leaves along it and a tendril at its end, in cream)
  const vine = (x0: number, y0: number, s: number, flip: number) => {
    const P = (x: number, y: number) => `${(x0 + x * s * flip).toFixed(1)},${(y0 + y * s).toFixed(1)}`;
    const leafAt = (x: number, y: number, a: number) => { const r = (a * Math.PI) / 180, c = Math.cos(r) * flip, q = Math.sin(r), L = 9 * s, W = 3.6 * s, X = x0 + x * s * flip, Y = y0 + y * s;
      return `<path d="M${X.toFixed(1)},${Y.toFixed(1)}Q${(X + c * L * 0.5 - q * W).toFixed(1)},${(Y + q * L * 0.5 + c * W * flip).toFixed(1)} ${(X + c * L).toFixed(1)},${(Y + q * L).toFixed(1)}Q${(X + c * L * 0.5 + q * W).toFixed(1)},${(Y + q * L * 0.5 - c * W * flip).toFixed(1)} ${X.toFixed(1)},${Y.toFixed(1)}Z" fill="${CREAM}"/>`; };
    return `<path d="M${P(0, 0)}C${P(10, -8)} ${P(22, -6)} ${P(30, 2)}S${P(44, 10)} ${P(48, 0)}q${(2 * s * flip).toFixed(1)},${(-6 * s).toFixed(1)} ${(-3 * s * flip).toFixed(1)},${(-7 * s).toFixed(1)}" fill="none" stroke="${CREAM}" stroke-width="${(1.8 * s).toFixed(1)}" stroke-linecap="round"/>`
      + leafAt(8, -5, -60) + leafAt(16, -6, 40) + leafAt(26, -2, -70) + leafAt(36, 6, 50) + `<circle cx="${(x0 + 30 * s * flip).toFixed(1)}" cy="${(y0 + 2 * s).toFixed(1)}" r="${(2.2 * s).toFixed(1)}" fill="#F4C14C"/>`;
  };
  // (the pattern: one cut-paper vine, mirrored left and right, a few thick strokes with fat leaves and a closed bud at each end,
  //  laid inside the green fields only)
  const WING = 'M-100,-40Q-60,-64 -10,-40Q-50,-30 -100,-40Z M100,-40Q60,-64 10,-40Q50,-30 100,-40Z', BAND = 'M-92,30Q0,116 92,30Q80,96 0,106Q-80,96 -92,30Z';
  const leaf = (x: number, y: number, a: number, L = 10, W = 4.6) => { const r = (a * Math.PI) / 180, c = Math.cos(r), q = Math.sin(r), X2 = x + c * L, Y2 = y + q * L;
    return `<path d="M${x},${y}Q${(x + c * L * 0.5 - q * W).toFixed(1)},${(y + q * L * 0.5 + c * W).toFixed(1)} ${X2.toFixed(1)},${Y2.toFixed(1)}Q${(x + c * L * 0.5 + q * W).toFixed(1)},${(y + q * L * 0.5 - c * W).toFixed(1)} ${x},${y}Z" fill="${CREAM}"/>`; };
  const bud = (x: number, y: number, r = 4.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}"/><circle cx="${x}" cy="${y}" r="${(r * 0.45).toFixed(1)}" fill="#F4C14C"/>`;
  const wingVine = `<path d="M-86,-42Q-56,-54 -24,-44" fill="none" stroke="${CREAM}" stroke-width="3.4" stroke-linecap="round"/>`
    + leaf(-72, -48, -115) + leaf(-56, -50, 70) + leaf(-42, -49, -110) + bud(-86, -42, 3.6) + bud(-22, -44, 4.4);
  const bandVine = `<path d="M-6,96Q-44,94 -72,62" fill="none" stroke="${CREAM}" stroke-width="3.6" stroke-linecap="round"/>`
    + leaf(-26, 95, 105, 11, 5) + leaf(-44, 91, -70, 11, 5) + leaf(-58, 81, 120, 10, 4.6) + bud(-73, 60, 4.6);
  // (the paper bows between the ribs: soft darker bands where it dips behind each rib, lighter where it swells)
  const ribs = [-80, -40, 40, 80].map((x) => `<path d="M${x},-70L${x * 1.05},140" stroke="${RED_SH}" stroke-opacity=".13" stroke-width="12"/>`).join('');
  const deco = inside(D, ribs
    + `<path d="M-100,-40Q-60,-64 -10,-40Q-50,-30 -100,-40Z M100,-40Q60,-64 10,-40Q50,-30 100,-40Z" fill="${TEAL}"/>`
    + `<path d="M-92,30Q0,116 92,30Q80,96 0,106Q-80,96 -92,30Z" fill="${TEAL}"/>`
    + inside(WING, `<g>${wingVine}</g><g transform="scale(-1 1)">${wingVine}</g>`) + inside(BAND, `<g>${bandVine}</g><g transform="scale(-1 1)">${bandVine}</g>`)
    + `<circle cx="0" cy="95" r="4.6" fill="${CREAM}"/><circle cx="0" cy="95" r="2" fill="#F4C14C"/>`
    + `<path d="M-70,44Q0,104 70,44" stroke="${GOLD}" stroke-width="5" fill="none"/>`
    // (light from the upper left: the right of the spine in shade, a lit edge along the left wing's top)
    + `<rect x="0" y="-100" width="140" height="260" fill="${RED_SH}" fill-opacity=".26"/><path d="M-122,-44Q-62,-84 0,-50" fill="none" stroke="${RED_HI}" stroke-opacity=".7" stroke-width="8"/>`
    + `<path d="M-104,16Q-90,132 0,134" fill="none" stroke="${RED_HI}" stroke-opacity=".45" stroke-width="7"/><path d="M-92,30Q-80,96 0,106" fill="none" stroke="${TEAL_SH}" stroke-opacity=".0"/>`)
    + line(D, GOLD, 4) + `<path d="${D}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  // (the gold flower, lit like the kite: each petal shaded on its lower right, a lit edge on its upper left, the same ink line)
  const petal = (a: number) => { const r = (a * Math.PI) / 180, x = Math.cos(r) * 13, y = 18 + Math.sin(r) * 13, P = poly(oval(x, y, 10, 10, 20));
    return mass([P], { c: GOLD, sh: '#B07A16', op: 0.55 }, { dx: 2.6, dy: 2.6 }) + `<path d="M${(x - 7).toFixed(1)},${(y + 2).toFixed(1)}a7.5,7.5 0 0 1 ${(9).toFixed(1)},${(-8.6).toFixed(1)}" fill="none" stroke="#FFE7A0" stroke-width="2.2" stroke-linecap="round"/><path d="${P}" fill="none" stroke="${INK}" stroke-width="1.8"/>`; };
  const flower = [0, 72, 144, 216, 288].map((a) => petal(a - 90)).join('') + fill(poly(oval(0, 18, 7, 7, 16)), CREAM) + `<path d="M-4,22a5,5 0 0 0 9,-1" fill="none" stroke="#D9B98A" stroke-width="2"/><path d="${poly(oval(0, 18, 7, 7, 16))}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  // (long tassels along the crescent's rim, blown to the left like his samping)
  const tassel = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = -100 + 200 * t, y = 16 + 118 * Math.sin(Math.PI * t) * 0.95 + 2, L = 34 + 10 * Math.sin(Math.PI * t);
    return `<path d="M${x.toFixed(1)},${y.toFixed(1)}q${(-L * 0.3).toFixed(1)},${(L * 0.5).toFixed(1)} ${(-L * 0.75).toFixed(1)},${(L * 0.8).toFixed(1)}" stroke="${GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M${x.toFixed(1)},${y.toFixed(1)}q${(-L * 0.3).toFixed(1)},${(L * 0.5).toFixed(1)} ${(-L * 0.75).toFixed(1)},${(L * 0.8).toFixed(1)}" stroke="#A8701C" stroke-width="1.2" fill="none" stroke-opacity=".6" transform="translate(1,1)"/>`; }).join('');
  const spine = `<path d="M0,-88V136" stroke="#6A3A1A" stroke-width="3.6"/><path d="M-118,-40Q0,-30 118,-40" stroke="#6A3A1A" stroke-width="2.6" fill="none"/>`;
  if (only) return `<g transform="translate(${KT.x},${KT.y}) rotate(${KT.rot}) scale(${KT.k})">${tassel}</g>`;
  const kite = `<g transform="translate(${KT.x},${KT.y}) rotate(${KT.rot}) scale(${KT.k})">` + fill(D, RED) + deco + spine + mass([head], { c: RED, sh: RED_SH, op: 0.4 }, { dx: 4, dy: 4, over: `<path d="M-15,-74a17,15 0 0 1 20,-9" fill="none" stroke="${RED_HI}" stroke-width="5" stroke-linecap="round" stroke-opacity=".8"/>` + line(head, GOLD, 4) + `<path d="${head}" fill="none" stroke="${INK}" stroke-width="2"/>` }) + flower + '</g>';
  // (the bridle: two legs, from the spine near the top and near the bottom, meeting in a knot; one taut line from there to his fist)
  const top = kpt(0, -30), bot = kpt(0, 100), knot = kpt(22, 140), C = '#3A2214';
  const bridle = `<path d="M${top[0].toFixed(1)},${top[1].toFixed(1)}L${knot[0].toFixed(1)},${knot[1].toFixed(1)}L${bot[0].toFixed(1)},${bot[1].toFixed(1)}" stroke="${C}" stroke-width="1.6" fill="none"/>`
    + `<circle cx="${knot[0].toFixed(1)}" cy="${knot[1].toFixed(1)}" r="2.6" fill="${C}"/>`
;
  return kite + bridle;
}

// ---- the film: the kite is the strong one. He holds it, dug in; a gust lifts him off his feet towards it; he lands, digs his
//      heels in and hauls it back; proud; then it dives, the line goes slack and he sits back on nothing; it yanks again and
//      drags him two steps; he digs in once more. The line is taut whenever it pulls.
const KLOOP = 8.1, KO = 2.0;
const HOLD: Pose = { u0: 45, f0: 38, a0: 212, b0: 222, a1: -22, b1: 312, roll: 24, px: 30, py: 0, heel0: 26, heel1: 0, y0: -16, y1: 0, x0: -14, x1: 0, hp: 12, hr: -10, hy: -30, hh: 0, tall: 1, bend: 0, press: 0, flop: -60, fly: 0 };
/** Lifted off his feet: the arm straight up at the kite, the body hanging under it on a slant, both feet trailing, peak and samping flying. */
const LIFT: Pose = { a0: 232, b0: 232, u0: 70, f0: 60, a1: -40, b1: 300, roll: -34, px: -40, py: -66, y0: -40, y1: -52, heel0: 44, heel1: 50, x0: 4, x1: 30, hp: 2, hr: 30, hy: -10, hh: -12, tall: 1.03, press: -0.03, bend: -4, flop: -128, fly: 1 };
const DIG: Pose = { u0: 45, f0: 38, a0: 196, b0: 200, a1: 34, b1: 300, roll: 30, px: 36, py: 14, y0: 0, heel0: -14, heel1: 20, x0: -34, x1: 6, hp: 18, hr: -14, hh: 6, tall: 0.94, press: 0.06, bend: 8, flop: -36, fly: 0.3 };
/** Proud: he turns to us, chin up; the kite rests calm above him. */
const WIN: Pose = { u0: 45, f0: 38, a0: 176, b0: 252, a1: 8, b1: 470, roll: 6, px: 10, py: -6, heel0: 0, heel1: 10, y0: 0, x0: -16, x1: 4, hp: 14, hr: -4, hy: 16, hh: -10, tall: 1.03, press: -0.02, bend: -4, flop: -48, fly: 0 };
const TRICK: Pose = { u0: 45, f0: 38, a0: 196, b0: 150, a1: -60, b1: 340, roll: 36, px: 46, py: 6, y0: -30, heel0: 8, x0: -30, hp: 16, hr: -16, hy: 10, hh: 4, tall: 1.02, press: 0, bend: 2, flop: -8, fly: 0 };
/** Looking at it, suspicious. */
const LOOK: Pose = { u0: 45, f0: 38, a0: 200, b0: 176, a1: 22, b1: 478, roll: 14, px: 30, py: 0, y0: 0, heel0: 0, hp: 8, hr: -10, hy: -6, hh: 2, tall: 1, bend: 0, flop: -30 };
/** Dragged: the pulling arm straight out in front, leaning after it, the feet scraping behind, heels down. */
const DRAG: Pose = { a0: 232, b0: 232, u0: 70, f0: 60, a1: -20, b1: 380, roll: -26, px: -10, py: 6, y0: 0, x0: -6, x1: 30, heel0: -18, heel1: -10, hp: 0, hr: 26, hy: -26, hh: -4, tall: 0.98, press: 0.02, bend: 6, flop: -110, fly: 0.8 };
const DRAG2: Pose = { roll: -20, px: -30, py: 4, x0: -26, x1: 10, heel0: -14, heel1: -16 };
const { y0: _y0, ...HOME_P } = HOLD; void _y0;
const K = { gust: 0.8, land: 1.4, win: 2.25, trick: 3.55, look: 3.95, yank: 5.05, step: 5.4, dig: 5.8, home: 6.6 };
/** A step inside a change: the foot rises and comes down again where the pose wants it. */
const stepOf = (i: 0 | 1, at: number, len: number, end: number, h = 22): Move[] => [
  { at, in: len * 0.45, feel: 'soft', to: { [`y${i}`]: Math.min(end, 0) - h } }, { at: at + len * 0.45, in: len * 0.55, feel: 'snap', to: { [`y${i}`]: end } }];
const at = (k: number) => KO + k;
const kiteBeats: Move[] = [
  // ---- the arrival: only the line first, sweeping down taut out of the top; then the kite sails in with him hanging from it;
  //      he lands, slides on his heels and digs in
  { at: 0, in: 0.001, feel: 'soft', to: { ...LIFT, px: -520, py: -330, x0: -516, x1: -490, y0: -370, y1: -382, a0: 232, b0: 232 } },
  { at: 0.25, in: 0.8, feel: 'soft', to: { ...LIFT, px: -70, py: -60, x0: -66, x1: -40, a0: 256, b0: 256, a1: -70, b1: 250 } },
  { at: 1.05, in: 0.1, feel: 'snap', to: { ...DIG, px: -40, y1: 0 }, lag: leads(0.03, 0, 0.04) },
  { at: 1.17, in: 0.4, feel: 'soft', to: { px: 34, heel0: -18 } },
  { at: 1.62, in: 0.3, feel: 'soft', to: HOLD, lag: leads(0.04, 0, 0.05) },
  // ---- the loop
  { at: at(K.gust) - 0.16, in: 0.12, feel: 'soft', to: { py: 5, roll: 27, press: 0.03 } },
  { at: at(K.gust), in: 0.2, feel: 'snap', to: LIFT, lag: leads(0, 0.02, 0.05) },
  { at: at(K.gust) + 0.25, in: 0.3, feel: 'soft', to: { px: -60, py: -74, a1: -70, b1: 250 } },
  { at: at(K.gust) + 0.55, in: 0.25, feel: 'soft', to: { a1: -10, b1: 330 } },
  { at: at(K.land), in: 0.14, feel: 'snap', to: { ...DIG, y1: 0 }, lag: leads(0.03, 0, 0.04) },
  { at: at(K.win), in: 0.36, feel: 'pop', to: WIN, lag: leads(0.04, 0, 0.05) }, ...stepOf(1, at(K.win), 0.36, 0, 24),
  { at: at(K.trick), in: 0.2, feel: 'snap', to: TRICK, lag: leads(0, 0.02, 0.05) }, ...stepOf(1, at(K.trick), 0.2, 0, 18),
  { at: at(K.look), in: 0.3, feel: 'soft', to: LOOK, lag: leads(0.06, 0, 0.04) },
  { at: at(K.yank), in: 0.18, feel: 'snap', to: DRAG, lag: leads(0, 0.02, 0.05) }, ...stepOf(1, at(K.yank), 0.18, 0, 16),
  { at: at(K.step), in: 0.2, feel: 'snap', to: DRAG2 }, ...stepOf(0, at(K.step), 0.2, 0, 18),
  { at: at(K.dig), in: 0.16, feel: 'snap', to: DIG, lag: leads(0.03, 0, 0.04) }, ...stepOf(1, at(K.dig), 0.16, 0, 18),
  { at: at(K.home), in: 0.42, feel: 'soft', to: HOME_P, lag: leads(0.04, 0, 0.05) }, ...stepOf(0, at(K.home), 0.42, -16, 14),
];
/** The kite is the other actor: where it is at each moment (x, y off its place, tilt, shiver, circling, slack), smoothly from
 *  key to key. It shivers before the gust, shoots up steeply and circles once, sits calm over him while he is proud, dives past
 *  his head, hangs still and innocent while he looks at it, then yanks. */
const KK: [number, number, number, number, number, number, number][] = [
  // t (loop time; negative = the arrival), x, y, tilt, shiver, circle, slack
  [-KO, -140, -560, -24, 0.7, 0, 0], [-KO + 0.25, -40, -480, -10, 0.7, 0, 0], [-KO + 1.05, -210, -170, -18, 0.3, 0, 0], [-KO + 1.6, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0], [0.45, 0, 0, 0, 0, 0, 0], [0.78, 4, 4, 4, 1, 0, 0],
  [1.05, -230, -125, -24, 0.2, 0, 0], [1.35, -230, -125, -24, 0, 1, 0], [1.55, -40, -60, -10, 0, 0, 0],
  [2.15, -30, -60, -6, 0.2, 0, 0], [2.5, -60, -80, 2, 0, 0, 0], [3.5, -60, -80, 2, 0, 0, 0],
  [3.67, 70, 50, 30, 0, 0, 1], [3.9, -120, 130, -14, 0, 0, 1], [4.95, -120, 130, -14, 0, 0, 1],
  [5.15, -260, -110, -18, 0.4, 0, 0], [5.8, -220, -90, -12, 0.3, 0, 0], [6.15, -60, -50, -6, 0.2, 0, 0], [7.0, 0, 0, 0, 0, 0, 0], [KLOOP, 0, 0, 0, 0, 0, 0],
];
function kiteKey(lt: number): number[] {
  let i = 0; while (i < KK.length - 2 && KK[i + 1][0] <= lt) i++;
  const A = KK[i], B = KK[i + 1], u = Math.max(0, Math.min(1, (lt - A[0]) / (B[0] - A[0] || 1))), e = u * u * (3 - 2 * u);
  return A.map((a, j) => a + (B[j] - a) * e).slice(1);
}
/** Loop time: the arrival runs below 0, then round and round. */
const loopT = (t: number) => (t < KO ? t - KO : (t - KO) % KLOOP);
/** The kite's place now. */
function kitePlace(t: number): [number, number, number, number] {
  const lt = loopT(t), [x, y, r, sh, circ, slack] = kiteKey(lt), w = (2 * Math.PI) / KLOOP, still = Math.max(0, 1 - Math.abs(lt - 4.42) / 0.55);
  const calm = 1 - Math.min(1, still * 1.6), bob = Math.sin(lt * w * 4) * 3 * calm, sway = Math.sin(lt * w * 3 + 1) * 2.4 * calm;
  const cu = lt > 1.05 && lt < 1.55 ? (lt - 1.05) / 0.5 : 0, ca = cu * 2 * Math.PI, cx = circ ? 0 : 0;
  void cx;
  const loop = cu > 0 ? [Math.sin(ca) * -46, (1 - Math.cos(ca)) * -30, Math.sin(ca) * -28] : [0, 0, 0];
  const shv = sh * Math.sin(t * 70) * 2.2;
  return [x + sway + loop[0], y + bob + loop[1], r + Math.sin(lt * w * 5) * 1.6 * calm + loop[2] + shv * 1.4, slack];
}
/** How the wind on the kite runs back into the tassels and the samping, a beat late: its sideways speed 0.4 s ago. */
function windLag(t: number, lag = 0.4): number { const a = kitePlace(Math.max(0, t - lag)), b = kitePlace(Math.max(0, t - lag - 0.05)); return Math.max(-1.6, Math.min(1.6, (a[0] - b[0]) / 0.05 / 220 + (a[2] - b[2]) / 0.05 / 160)); }
const KN = 14;
/** The line: a dark cord, thicker near his hand. */
const LINE_SVG = `<path d="M0,-1.1L300,-0.8L300,0.8L0,1.1Z" fill="#3A2214"/>`;
export const malayB: Costume = {
  id: 'malayB', who: { body: 0, skin: SKIN_I, hair: 1, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F4C9F0', at: [-180, -100], high: 800 },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -40, 0])[0] }, peakB: { on: 'cap', at: F.inHead(HINGE)[0] }, clothB: { on: 'world', at: [CL[0], CL[1], 0] }, kiteB: { on: 'world', at: [-112, -70, 0] } }; },
  body(f, F, k) {
    const v = F.view, H = F.pose, legs = H.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    // ---- trousers: two straight emerald tubes
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], TROUSER, { dx: -8, dy: -4, cast: [L[i].fold([[(i ? 1 : -1) * 20, 172], [(i ? 1 : -1) * 26, 186], [(i ? 1 : -1) * 18, 198]], v, 4)] }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    // ---- the ankle: a short skin column from inside the trouser hem down into the sandal, carried by the foot, so no gap shows
    const ankle = (i: 0 | 1): Piece => { const d = i ? 1 : -1, a = legs[i][2], cx = a[0] + d * 3; return { ...k.foot(i, fill(new Lathe([[184, 8, 8, cx, a[2]], [207, 8.5, 8.5, cx, a[2]]]).outline(v), SKIN.sh)), name: `ankle${i}` }; };
    // ---- capal: open leather sandals, a strap over the instep
    const shoe = (i: 0 | 1): Piece => {
      const a = legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), Q = footAt([a[0], a[1], a[2]], yaw, F.stance.ball ?? 17);
      const sole = new Egg(Q(0, 209, 10), [15, 2.6, 27], 0, yaw), foot = new Egg(Q(0, 205, 9), [11.5, 4.8, 24], -4, yaw), strap = new Egg(Q(0, 203.4, 12), [12.4, 3, 5], -6, yaw);
      return k.foot(i, mass([sole.outline(v)], SOLE, { dx: -3, dy: -1 }) + mass([foot.outline(v)], SKIN, { dx: -3, dy: -3 }) + mass([strap.outline(v)], LEATHER, { dx: -2, dy: -2 }));
    };
    // ---- the baju: emerald, the stand-up collar with a gold edge, five gold buttons down the opening
    const placket: P2[] = [[-2, 54], [-2, 104]], buttons = [60, 70, 80, 90, 100].map((y) => fill(BAJU.decal(-2, y, oval(0, 0, 3.4, 3.4, 16), v), GOLD) + fill(BAJU.decal(-2.8, y - 0.8, oval(0, 0, 1.3, 1.3, 10), v), '#FFF0BE')).join('');
    const collar = new Lathe([[42, 21, 20], [53, 23, 22]]).outline(v), baju = mass([BAJU.outline(v, 46, 140)], SILK, { ...lit(shadeOf(BAJU, v), 'silk', SILK), cast: [shade, BAJU.fold([[-50, 70], [-56, 90], [-52, 108]], v, 5)], over: line(BAJU.line(placket, v), SILK.sh, 2.4) + buttons });
    const coll = mass([collar], SILK, { dx: -3, dy: 0, over: line(new Lathe([[42, 21, 20], [53, 23, 22]]).ring(() => 43, v), GOLD, 2.6) });
    // ---- the samping: maroon songket, a wide gold band at its hem, small gold lozenges, the wrap's edge slanting down the front
    const bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
    let loz = ''; for (const [y, m, o] of [[124, 12, 0], [137, 13, 0.5]] as [number, number, number][]) for (let i = 0; i < m; i++) { const t = (i + o) * (360 / m); if (SAMPING.face(t, y, v) > 0.3) loz += fill(SAMPING.decal(t, y, [[0, -4.4], [3.2, 0], [0, 4.4], [-3.2, 0]], v), GOLD); }
    const hem = SAMPING.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 151]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, 159.5])], v);
    const wrapEdge = SAMPING.line(soften([[-30, 114], [-26, 130], [-20, 146], [-18, 151]], 6), v);
    const samp = mass([SAMPING.outline(v, bow(112, 1.5), bow(162, 2))], SONGKET, { ...lit(shadeOf(SAMPING, v), 'cloth', SONGKET), cast: [SAMPING.fold([[30, 120], [36, 140], [34, 158]], v, 5), SAMPING.fold([[-66, 122], [-72, 142], [-70, 158]], v, 5)], over: loz + mass([hem], { c: GOLD, sh: GOLD_SH, op: 0.4 }, { dx: -1, dy: -1 }) + line(wrapEdge, GOLD, 3) + line(SAMPING.ring(bow(112.5, 1.5), v), GOLD, 3.2) });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: SILK, trim: GOLD, w: [10, 12.5], long: 9 });
    const W: [number, number, number] = [14, 12.5, 11];
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, SILK), cuff(i)];
    void ankle; void shoe;
    return [
      ...k.floor({ rx: 60 }),
      ...arm(far),
      leg(far), leg(near),
      // (the feet drawn whole, hem to sandal, where this pose puts them: the front heel lifted by the pull, the back foot dug in)
      ...([0, 1] as const).map((i) => legPiece(F, i, { dir: -1, hem3: [legs[i][2][0] + (i ? 3 : -3), 199, legs[i][2][2]], foot: 24, lift: 6, hw: 14.5, hh: 8, calf: 8.5, cloth: TROUSER, skin: SKIN, ink: '#062A22', shoe: { sole: SOLE, strap: LEATHER } }, F.bag(i))),
      { name: 'neck', svg: fill(new Lathe([[36, 17, 17], [56, 19, 18]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'baju', svg: baju, on: (p: V3) => F.trunk(p[1]), deep: deepLathe(BAJU, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'samping', svg: samp, on: F.robe(0.3), deep: deepLathe(SAMPING, v), cell: 8, morph: [{ by: 'grown', d: (p: V3): V3 => { const w = Math.max(0, p[1] - 116) / 46; return [-w * w * 26 - w * 6, -w * w * 6, 0]; } }, { by: 'swing', d: (p: V3): V3 => { const w = Math.max(0, p[1] - 112) / 50; return [w * 16, -w * 3 + Math.sin(p[0] / 14) * w * 5, 0]; } }] },
      { name: 'collar', svg: coll, on: 'neck', cell: 40 },
      { name: 'tassels', svg: kiteArt('tassels'), on: 'kiteB', placed: true, cell: 10, box: [-330, -300, 330, 420], deep: () => -121, morph: [{ by: 'tsw', d: (p: V3): V3 => {
        const r = (-KT.rot * Math.PI) / 180, X = (p[0] - KT.x) / KT.k, Y = (p[1] - KT.y) / KT.k, lx = X * Math.cos(r) - Y * Math.sin(r), ly = X * Math.sin(r) + Y * Math.cos(r);
        const rim = 18 + 112 * Math.sin(Math.PI * Math.max(0, Math.min(1, (lx + 100) / 200))), d = Math.max(0, Math.min(1, (ly - rim) / 44));
        return [d * d * 26, -d * 5, 0]; } }] },
      { name: 'kite', svg: kiteArt(), on: 'kiteB', placed: true, cell: 12, box: [-330, -300, 330, 420], deep: () => -120 },
      k.ribbon('kline', LINE_SVG, { long: 300, wide: 4, n: KN, cols: 60, always: true }),
      HEAD,
      ...arm(near),
      ...[0, 1, 2, 3].map((j): Piece => ({ name: `cloth${j}`, svg: clothArt(j), on: 'clothB', cell: 12, placed: true, when: { by: 'fold', is: j } })),
    ];
  },
  head(f, v) {
    const T = tanjak(v), under = fill(shift(T.out, 2, 7), '#3A0A18', ' fill-opacity=".28"');
    return [
      { name: 'face', svg: (q) => browed(bareFace(f, v, q, under)), deep: bareDeep(v), on: 'head', cell: 9, morph: [GROWN], when: { by: 'hat', is: 1 } },
      { name: 'faceB', svg: (q) => browed(bareFace(f, v, q)), deep: bareDeep(v), on: 'head', cell: 9, morph: [GROWN], when: { by: 'hat', is: 0 } },
      // (the peak bends over from the band as one cloth: the root turns little, the rest more and more, then all of it)
      { name: 'peak', svg: T.top, box: T.box, deep: () => v.z([0, 0, 0]) + 19, on: 'cap', cols: 10, rows: 16, when: { by: 'hat', is: 1 }, keys: { by: 'flop', at: Array.from({ length: 19 }, (_, j) => -20 + j * 10), to: (deg, a, b) => {
        const [bx, by, bw, bh] = T.box, x = bx + bw * a, y = by + bh * b, [hx, hy] = T.hinge, s = Math.max(0, hy - y), w = soft(Math.min(1, s / 34)), r = (deg * w * Math.PI) / 180, dx = x - hx, dy = y - hy;
        return [hx + dx * Math.cos(r) - dy * Math.sin(r), hy + dx * Math.sin(r) + dy * Math.cos(r)]; } } },
      { name: 'tanjak', svg: T.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40, when: { by: 'hat', is: 1 } },
    ];
  },
  play: {
    open: KO, loop: KLOOP, base: { grown: 1, hat: 1, fold: 9 }, beats: kiteBeats,
    faces: {
      joy: { xp: 'excited', gaze: [-1.7, -0.35], act: { mouth: 'cheer', lids: { l: [0, 0], r: [0, 0] } } },
      wait: { xp: 'happy', act: { mouth: 'smile', lids: { l: [0.8, 0.8], r: [0.8, 0.8], arch: 0.6, shut: true } } },
      proud: { xp: 'happy', gaze: [0.3, -0.2], act: { mouth: 'smile', lids: { l: [0.28, 0.2], r: [0.28, 0.2] } } },
      up: { xp: 'happy', gaze: [0.5, -0.9], act: { mouth: 'smile', lids: { l: [0.18, 0.12], r: [0.18, 0.12] } } },
      shock: { xp: 'wow', gaze: [0.7, -0.6], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } },
      shock2: { xp: 'excited', gaze: [0.8, -0.5], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      fix: { xp: 'happy', gaze: [0.8, -0.7], act: { mouth: 'flat', lids: { l: [0.2, 0.2], r: [0.2, 0.2] } } },
      sly: { xp: 'aside', gaze: [0.9, -0.6], act: { mouth: 'side', lids: { l: [0.5, 0.35], r: [0.5, 0.35] } } },
      grit: { xp: 'happy', gaze: [-1, -0.5], act: { mouth: 'grit', lids: { l: [0.45, 0.4], r: [0.45, 0.4] } } },
      yank: { xp: 'wow', gaze: [-1, -0.8], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } },
      oops: { xp: 'wow', gaze: [-0.8, 0.6], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      glee: { xp: 'excited', gaze: [0.2, -0.3], act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
    },
    mood: [[0, 'yank'], [1.03, 'grit'], [1.62, 'joy'], [at(K.gust) - 0.08, 'yank'], [at(K.land) - 0.03, 'grit'], [at(K.win) + 0.04, 'proud'], [at(K.trick) + 0.02, 'oops'], [at(K.look) + 0.05, 'sly'], [at(K.yank) - 0.02, 'yank'], [at(K.dig) - 0.03, 'grit'], [at(K.home) + 0.06, 'joy']],
    hands: [[[0, 'fist']], [[0, 'open'], [1.03, 'fist'], [1.62, 'open'], [at(K.land) - 0.02, 'fist'], [at(K.win), 'hip'], [at(K.trick), 'open'], [at(K.look), 'fist'], [at(K.yank), 'open']]],
    own(q: Now) {
      const { t, p, C, P, L } = q; p.hat = 1; p.fold = 9; p.flop = C.flop ?? 0;
      // (the wind: the samping flies while he is lifted, and both it and the tassels follow the kite's pull a beat late)
      const fly = C.fly ?? 0, wl = windLag(t);
      p.grown = 1 + fly * 0.15; p.swing = Math.max(-1, Math.min(1.4, -wl * 0.9 + fly * 0.6)); p.tsw = Math.max(-1.4, Math.min(1.4, -windLag(t, 0.35) * 1.4 + 0.25));
      // (the kite on the wind; the line from its knot to his fist, straight and trembling while it pulls, sagging when slack)
      const [kx, ky, kr, slack] = kitePlace(t), KB: V3 = [-112, -70, 0], R = turned(kr), T0: V3 = [KB[0] + kx - 28, KB[1] + ky - 26, 0];
      P.kiteB = mat(R, T0);
      const kn = kpt(22, 140), dx = kn[0] - KB[0], dy = kn[1] - KB[1], knot: V3 = [T0[0] + R[0] * dx + R[1] * dy, T0[1] + R[3] * dx + R[4] * dy, 0];
      const H = P.hand0, fb = ((C.b0 ?? 222) * Math.PI) / 180, fist: V3 = [H[9] + Math.cos(fb) * 17, H[10] + Math.sin(fb) * 17, 0], sag = slack * 46 + 2, len = Math.hypot(knot[0] - fist[0], knot[1] - fist[1]) || 1, nx = -(knot[1] - fist[1]) / len, ny = (knot[0] - fist[0]) / len;
      const shake = (1 - slack) * 1.2 * Math.sin(t * 61);
      L.kline = Array.from({ length: KN }, (_, j): V3 => { const u = j / (KN - 1), s4 = Math.sin(Math.PI * u), off = shake * s4 + slack * Math.sin(u * 9 + t * 7) * 4 * s4;
        return [fist[0] + (knot[0] - fist[0]) * u + nx * off, fist[1] + (knot[1] - fist[1]) * u + sag * s4 + ny * off, 0]; });
    },
  },
};
void deepEgg; void leaf;
