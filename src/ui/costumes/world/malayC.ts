// The Malay kite, round 3 (25 Dec, rebuilt after Marwan's "not alive"): a young clean-shaven man in a calm sage baju Melayu,
// a plum songket samping at his hip, a folded tanjak; and a wau bulan bigger than he is, the second character, who acts first.
// Story: he wants to show everyone his kite; the kite wants to play; when he wins the tug of war it gives in all at once, he
// lands on his bottom, and then it swoops under him and carries him off laughing in the bowl of its crescent.
// Shape in plain black: a round moon kite (leaf wing sweeping up, a crescent opening upward, a spine joining them) and a slim man.
import { Lathe, View, fill, inside, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { footAt, bareDeep, bareFace, clothCuff } from '../kit/parts';
import { mul, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { HANDS } from '../kit/hand';
import { cuffLine, elbowFolds, inkArm, lit, openArm, turned as round } from '../kit/stuff';

// ---------- his colours: calm, so the kite is the brightest thing
const SILK: Tone = { c: '#6E9C8C', sh: '#2C4E4A', op: 0.5, hi: '#A2C8B6', back: '#5A8478', ink: '#1C3532' } as Tone;
const SILK2: Tone = { c: '#5E8C7E', sh: '#244440', op: 0.5, hi: '#8EB8A6', back: '#4E766C', ink: '#1C3532' } as Tone;
const TROUSER: Tone = { c: '#628E80', sh: '#26443F', op: 0.5, hi: '#93BBA9', back: '#527A6E', ink: '#1C3532' } as Tone;
const SONGKET: Tone = { c: '#5A2440', sh: '#260A1A', op: 0.52, hi: '#7E3A5C', ink: '#1E0814' } as Tone, FOLD: Tone = { c: '#46182E', sh: '#1E0814', op: 0.5 }, GOLD = '#D9B25A', GOLD_SH = '#8E6A28';
const SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.5, ink: '#4A2418', inkW: 1.5 } as Tone;
const SOLE: Tone = { c: '#3A2016', sh: '#160804', op: 0.4, ink: '#120604' } as Tone, STRAP: Tone = { c: '#7A4428', sh: '#2E140A', op: 0.45, ink: '#1E0C06' } as Tone;
const HTONE: Tone = { c: SKIN.c, sh: SKIN.sh, op: 0.95, ink: SKIN.ink, inkW: 1.5 } as Tone;
const n = (x: number) => Math.round(x * 100) / 100;

/** The baju: easy at the shoulders, falling straight; its lower part hides under the samping. */
const BAJU = new Lathe([[46, 25, 22], [56, 38, 32], [70, 46, 38], [90, 45, 37], [110, 44, 36], [126, 46, 38], [140, 48, 40]]);
/** The samping: wrapped at the waist, a little flare, to just above the knee; its hem curved, not cut straight. */
const SAMPING = new Lathe([[110, 45, 37], [118, 48, 40], [132, 51, 42], [146, 54, 44], [156, 55.5, 45.5], [160, 54, 44.4], [162, 51, 42]]);

const STANCE: Stance<SuitPose> = { deg: 20, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -6, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-34, 82, 0], e: [-72, 102, 14], h: [-96, 80, 34], ang: 3.0 }, { s: [34, 82, 0], e: [76, 102, 6], h: [100, 80, 12], ang: 3.0 }],
  legs: [[[-15, 138, 2], [-22, 168, 8], [-26, 199, 10]], [[15, 138, 0], [20, 168, 4], [24, 199, 2]]], feet: [{ yaw: 78 }, { yaw: -76 }],
  head: { turn: -12, tilt: -3, gaze: [0, 0] },
} };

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

/** A tube along the leg whose ends are cut square (a hem, a rolled cuff), not rounded: `open` the first end too. */
function cut(pts: P3[], w: number[], v: View, open = false): string {
  const P: P2[] = [], W: number[] = [], n = 9, k = pts.length, cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < k - 1; i++) for (let j = 0; j < n + (i === k - 2 ? 1 : 0); j++) { const q = [i - 1, i, i + 1, i + 2].map((x) => Math.max(0, Math.min(k - 1, x))), t = j / n; P.push(v.at([0, 1, 2].map((a) => cr(pts[q[0]][a], pts[q[1]][a], pts[q[2]][a], pts[q[3]][a], t)) as P3)); W.push(cr(w[q[0]], w[q[1]], w[q[2]], w[q[3]], t)); }
  return rope(P, W, open, 0);
}
const to3 = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** A trouser leg, hip to ankle, one piece hung on the leg; the hem cut clean at the ankle. */
function trouser(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, [hip, knee, a] = H.legs[i], d = i ? 1 : -1, top: P3 = [hip[0] - d * 4, hip[1] - 22, hip[2]];
  const pts = [top, hip, to3(hip, knee, 0.55), knee, to3(knee, a, 0.5), to3(knee, a, 0.93)], w = [31, 32, 30, 27, 23, 21];
  const C = cut(pts, w, v), crease = soften([to3(hip, knee, 0.3), to3(hip, knee, 0.8), to3(knee, a, 0.4)].map((p) => v.at([p[0] - d * 2, p[1], p[2] + 24])), 4);
  return { name: `leg${i}`, on: (p) => k.F.leg(i, p[0], p[1]), cell: 3, deep: deepEgg([a[0], 168, 4], [28, 60, 30], v),
    svg: mass([C], TROUSER, { ...lit(round({ pts, w }, v, 0.36), 'cloth', TROUSER, { k: 0.7 }), marks: line(poly(crease, false), TROUSER.sh!, 2.2, ' stroke-opacity=".3"') }) };
}
/** Capal: a bare foot on a dark leather sole, one broad strap over the instep. */
function foot(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17);
  const side: [number, number][] = [[-7, 190], [-8.6, 196], [-14.6, 199.4], [-18.4, 203.4], [-18, 207.2], [-13.4, 209.4], [-6, 209.8], [10, 209.4], [24, 209.4], [33, 209.2], [38.6, 207.6], [39.4, 204.6], [37, 202.4], [30, 201.8], [22, 200.2], [12, 197], [6, 193.4], [5, 190]];
  const out = poly(soften(side.map(([z, y]) => v.at(P(0, y, z))), 5));
  const sole = poly(soften(([[-19.5, 208], [-14, 214], [10, 214], [36, 213.6], [42.4, 210.6], [40, 207.6], [24, 209.4], [-6, 209.8], [-18.6, 206.4]] as [number, number][]).map(([z, y]) => v.at(P(0, y, z))), 4));
  const strap = poly(soften(([[8, 196.6], [18, 199.8], [22, 210], [12, 210], [4, 199]] as [number, number][]).map(([z, y]) => v.at(P(0, y, z))), 3));
  return k.foot(i, mass([out], SKIN, { dx: -3, dy: -1.6, hi: 1.6 }) + mass([sole], SOLE, { dx: -1, dy: -1 }) + mass([strap], STRAP, { dx: -1.4, dy: -1.4, hi: 1 }));
}

// ---------- the kite, the other actor, on its own bone; drawn in its own units (S a unit), round its middle
const S = 2.1;
const RED = '#EC4A3A', RED_SH = '#A42026', RED_HI = '#FF8C6C', CREAM = '#FFF1D6', KINK = '#4A1410', BAMBOO = '#C8964C';
const wingY = (u: number) => { const t = 1 - u * u, sw = -24 * u * u; return [-36 - 60 * Math.pow(t, 0.8) + sw, -36 + 13 * t + sw]; };
function wingPath(): string {
  const top: P2[] = [], bot: P2[] = [];
  for (let j = 0; j <= 48; j++) { const u = -1 + j / 24, [a, b] = wingY(u); top.push([126 * u, a - (Math.abs(u) > 0.92 ? 0 : 0)]); bot.push([126 * u, b]); }
  return poly(soften([...top, ...bot.reverse()], 3));
}
function moonPath(): string {
  const P: P2[] = [], a0 = -42, a1 = 222;
  for (let a = a0; a <= a1; a += 4) { const r = (a * Math.PI) / 180; P.push([92 * Math.cos(r), 30 + 92 * Math.sin(r)]); }
  for (let a = a1; a >= a0; a -= 4) { const r = (a * Math.PI) / 180; P.push([70 * Math.cos(r), -4 + 74 * Math.sin(r)]); }
  return poly(soften(P, 3));
}
const FIN = 'M0,118C12,124 26,136 24,150C16,146 8,146 0,156C-8,146 -16,146 -24,150C-26,136 -12,124 0,118Z';
/** The kite: wing, moon, spine, fin, one large flower on the wing, a thin cream border, tassels at the wing tips. */
function kiteSvg(): string {
  const W = wingPath(), M = moonPath(), w = (x: number) => (x / S).toFixed(2);
  const petal = (a: number) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), x = c * 13, y = -64 + s * 13;
    return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="12" ry="7.4" transform="rotate(${a} ${n(x)} ${n(y)})" fill="${CREAM}"/>`; };
  const leafAt = (x: number, y: number, a: number, L: number) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), W2 = L * 0.34;
    return `<path d="M${n(x)},${n(y)}Q${n(x + c * L / 2 - s * W2)},${n(y + s * L / 2 + c * W2)} ${n(x + c * L)},${n(y + s * L)}Q${n(x + c * L / 2 + s * W2)},${n(y + s * L / 2 - c * W2)} ${n(x)},${n(y)}Z" fill="${CREAM}"/>`; };
  const flower = [0, 72, 144, 216, 288].map((a) => petal(a - 90)).join('') + `<circle cx="0" cy="-64" r="8" fill="${GOLD}"/><circle cx="-2" cy="-66" r="3" fill="#FFE7A6"/>`
    + `<path d="M22,-64Q44,-74 64,-62" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/><path d="M-22,-64Q-44,-74 -64,-62" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`
    + leafAt(36, -70, -30, 18) + leafAt(52, -68, 20, 16) + leafAt(-36, -70, 210, 18) + leafAt(-52, -68, 160, 16);
  const shade = `<path d="M8,-140L160,-140L160,200L8,200Z" fill="${RED_SH}" fill-opacity=".28"/>`;
  const wingBorder = `<path d="${W}" fill="none" stroke="${CREAM}" stroke-width="2.4" transform="translate(0 -1) scale(.93 .9) translate(0 -5)"/>`;
  const moonLit = `<path d="M-74,30Q-60,92 0,104" fill="none" stroke="${RED_HI}" stroke-width="7" stroke-opacity=".55" stroke-linecap="round"/><path d="M-110,-62Q-60,-100 0,-98" fill="none" stroke="${RED_HI}" stroke-width="7" stroke-opacity=".55" stroke-linecap="round"/>`;
  const moonBorder = (() => { const P: P2[] = []; for (let a = -30; a <= 210; a += 4) { const r = (a * Math.PI) / 180; P.push([84 * Math.cos(r), 20 + 88 * Math.sin(r)]); } return `<path d="${poly(soften(P, 3), false)}" fill="none" stroke="${CREAM}" stroke-width="2.4"/>`; })();
  const tassel = (d: number) => { const [, b] = wingY(1), x = d * 124, y = b - 2; return `<path d="M${x},${y}q${d * 4},14 ${d * 2},30" stroke="${GOLD}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${x + d * 2 - 5},${y + 28}h10l3,16h-16Z" fill="${GOLD}" stroke="${GOLD_SH}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4" fill="${GOLD}" stroke="${GOLD_SH}" stroke-width="1.2"/>`; };
  const ink = (d: string, wd = 2.6) => `<path d="${d}" fill="none" stroke="${KINK}" stroke-width="${wd}" stroke-linejoin="round"/>`;
  const spine = `<path d="M0,-108V122" stroke="#5A3416" stroke-width="7.4" stroke-linecap="round"/><path d="M0,-108V122" stroke="${BAMBOO}" stroke-width="4.6" stroke-linecap="round"/><path d="M-1,-100V-60M-1,-20V40" stroke="#E8C080" stroke-width="1.4"/>`;
  const head = `<circle cx="0" cy="-110" r="10" fill="${RED}"/>` + ink(poly(oval(0, -110, 10, 10, 24)), 2.4);
  const fin = `<path d="${FIN}" fill="${RED}"/>` + inside(FIN, `<path d="M0,118V156" stroke="${RED_SH}" stroke-width="10" stroke-opacity=".35"/>`) + ink(FIN, 2.4);
  const body = `<path d="${M}" fill="${RED}"/>` + inside(M, shade + moonLit + moonBorder) + ink(M) + fin
    + `<path d="${W}" fill="${RED}"/>` + inside(W, shade + flower + wingBorder) + ink(W) + tassel(-1) + tassel(1) + spine + head;
  void w;
  return `<g transform="scale(${S})">${body}</g>`;
}
/** Where the line ties onto the spine (kite units): in the gap between wing and moon. */
const TIE: P2 = [0, 2];
const KN = 12, LINE_SVG = `<path d="M0,-1.2L400,-0.9L400,0.9L0,1.2Z" fill="#3A2214"/>`;

// ---------- the beats (held still for the stills now; the film after they pass)
/** 1 Showing it off: weight on his back leg, hip out, the front foot on its heel; the line hand up to the side, the other on
 *  his hip; chest up; his head turned to us, not to the kite. */
const SHOW: Pose = { a0: 214, b0: 236, u0: 52, f0: 46, w0: 0, a1: 17, b1: 137, s0: -6, s1: 0, px: -66, x0: -118, x1: -74, heel0: -36, heel1: 0, y0: 0, y1: 0, roll: 6, hp: 12, hr: -6, hy: 22, hh: -6, tall: 1.05, py: -4, bend: -6, bend2: -6, twist: 8 };
/** 5 Carried off: sitting in the bowl of the moon, leaning back, head back laughing, legs dangling in front; one hand on the
 *  moon's edge, the other arm thrown up. */
const RIDE: Pose = { a0: 172, b0: 200, u0: 50, f0: 44, w0: 0, a1: -28, b1: -58, u1: 52, f1: 46, s0: 0, s1: -10, hp: -14, hr: 18, hy: 6, hh: -10, tall: 0.92, py: -125, bend: 10, bend2: 8, roll: 18, px: -202, heel0: 10, heel1: 10, x0: -336, x1: -306, y0: -150, y1: -160, twist: 0 };
const T = { show: 0.3, ride: 2.0, back: 3.6, end: 4.2 };
const beats: Move[] = [
  { at: T.show, in: 0.4, feel: 'soft', to: SHOW },
  { at: T.ride, in: 0.4, feel: 'soft', to: RIDE },
  { at: T.back, in: 0.5, feel: 'soft', to: 'rest', near: true },
];
/** The kite's place by time: x, y, tilt, wide, high (its acting: proud and straight; flat and wide under him). */
function kiteAt(t: number): [number, number, number, number, number] {
  return t < 1.7 ? [-270, -290, -4, 1, 1] : t < 3.5 ? [-208, -179, -6, 1.14, 1] : [-300, -250, -4, 1, 1];
}
export const malayC: Costume = {
  id: 'malayC', who: { body: 0, skin: SKIN_I, hair: 1, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F4C9F0', at: [-217, -145], high: 860 },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -40, 0])[0] }, peakB: { on: 'cap', at: F.inHead(HINGE)[0] }, kiteB: { on: 'world', at: [0, 0, 0] } }; },
  body(f, F, k) {
    const v = F.view, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far, W: [number, number, number] = [21, 19, 17.5];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const sleeve = (i: 0 | 1): Piece[] => !i ? openArm(k, i, W, SILK, -1) as Piece[] : [...inkArm(k, i, W, SILK, { name: `ink${i}` }), k.arm(i, W, SILK, { band: [2.6, 13], name: `arm${i}` })];
    const end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 18, SILK.ink!, bend(i)), ...cuffLine(k, i, 16.5, SILK), ...(i === near ? [clothCuff(k, i, { tone: SILK2, trim: GOLD, w: [14, 17.5], long: 14, back: 10 })] : [])];
    const hand = (i: 0 | 1, side: 1 | -1) => k.hand(i, { side, tone: HTONE, shapes: { hip: HANDS.hip } });
    // ---- the baju: a stand-up collar with a gold edge, three gold buttons, two soft folds where the sleeve pulls
    const placket: P2[] = [[-2, 54], [-2, 100]], buttons = [62, 76, 90].map((y) => fill(BAJU.decal(-2, y, oval(0, 0, 3.2, 3.2, 16), v), GOLD)).join('');
    const folds = [[[-56, 74], [-60, 90], [-56, 104]], [[50, 76], [56, 92], [52, 104]]].map((q) => BAJU.fold(q as P2[], v, 4));
    const baju = mass([BAJU.outline(v, 46, 140)], SILK, { ...lit(round(BAJU, v, 0.36), 'cloth', SILK, { k: 0.8 }), cast: [shade, ...folds], marks: fill(folds.join(''), SILK.ink!, ' fill-opacity=".35"'), over: line(BAJU.line(placket, v), SILK.sh!, 2.2) + buttons });
    const COL = new Lathe([[42, 23, 21], [53, 25, 23]]), coll = mass([COL.outline(v)], SILK, { dx: -3, dy: 0, over: line(COL.ring(() => 43, v), GOLD, 2.4) });
    // ---- the samping: plum songket, a broad gold band near its hem, the wrap's edge down the front, a few big gold lozenges
    const bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
    let loz = ''; for (let i = 0; i < 8; i++) { const t = i * 45 + 10; if (SAMPING.face(t, 132, v) > 0.35) loz += fill(SAMPING.decal(t, 132, [[0, -6], [4.4, 0], [0, 6], [-4.4, 0]], v), GOLD); }
    const band = SAMPING.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 147]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, 154])], v);
    const wrapEdge = SAMPING.line(soften([[-26, 112], [-22, 130], [-18, 146], [-16, 159]], 6), v);
    const sfold = [SAMPING.fold([[30, 122], [34, 140], [32, 158]], v, 4.4), SAMPING.fold([[-60, 124], [-64, 142], [-62, 158]], v, 4.4)];
    const samp = mass([SAMPING.outline(v, bow(110, 1.5), bow(161, 2.5))], SONGKET, { ...lit(round(SAMPING, v, 0.4), 'cloth', SONGKET, { k: 0.7 }), cast: sfold, over: loz + fill(band, GOLD, ' fill-opacity=".92"') + line(wrapEdge, GOLD, 2.6) + line(SAMPING.ring(bow(110.5, 1.5), v), GOLD, 2.6) });
    return [
      ...k.floor({ rx: 70 }),
      { name: 'kite', svg: kiteSvg(), on: 'kiteB', placed: true, cell: 14, box: [-290, -256, 580, 600], deep: () => -2000 },
      k.ribbon('kline', LINE_SVG, { long: 400, wide: 4, n: KN, cols: 60, always: true }),
      ...hand(far, 1), ...sleeve(far), ...end(far),
      trouser(k, far), foot(k, far), trouser(k, near), foot(k, near),
      { name: 'neck', svg: fill(new Lathe([[36, 17, 17], [56, 19, 18]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'baju', svg: baju, on: (p: V3) => F.trunk(p[1]), deep: deepLathe(BAJU, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'samping', svg: samp, on: F.robe(0.3), deep: deepLathe(SAMPING, v), cell: 6 },
      { name: 'collar', svg: coll, on: 'neck', cell: 40 },
      HEAD,
      ...hand(near, -1), ...sleeve(near), ...end(near),
    ];
  },
  head(f, v) {
    const T2 = tanjak(v), under = fill(shift(T2.out, 2, 7), '#2A0A18', ' fill-opacity=".26"');
    return [
      { name: 'face', svg: (q) => browed(bareFace(f, v, q, under)), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'peak', svg: T2.top, box: T2.box, deep: () => v.z([0, 0, 0]) + 19, on: 'cap', cell: 20 },
      { name: 'tanjak', svg: T2.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
    ];
  },
  play: {
    open: 0, loop: T.end, base: {}, beats,
    faces: {
      show: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer' } },
      laugh: { xp: 'happy', gaze: [0, -0.3], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
    },
    mood: [[0, 'show'], [T.ride - 0.2, 'laugh'], [T.back, 'show'], [T.end, 'show']],
    hands: [[[0, 'fist'], [T.ride - 0.2, 'fist'], [T.back, 'fist']], [[0, 'hip'], [T.ride - 0.2, 'open'], [T.back, 'hip']]],
    own(q: Now) {
      const { t, P, L, C } = q, [x, y, r, sx, sy] = kiteAt(t % T.end), R = mul(turned(r), [sx, 0, 0, 0, sy, 0, 0, 0, 1]);
      P.kiteB = mat(R, [x, y, 0]);
      const tie: V3 = [x + (R[0] * TIE[0] + R[1] * TIE[1]) * S, y + (R[3] * TIE[0] + R[4] * TIE[1]) * S, 0];
      const H = P.hand0, fb = ((C.b0 ?? 236) * Math.PI) / 180, fist: V3 = [H[9] + Math.cos(fb) * 17, H[10] + Math.sin(fb) * 17, 0];
      L.kline = Array.from({ length: KN }, (_, j): V3 => { const u = j / (KN - 1); return [fist[0] + (tie[0] - fist[0]) * u, fist[1] + (tie[1] - fist[1]) * u + Math.sin(Math.PI * u) * 6, 0]; });
    },
  },
};
void soft; void rope; void GOLD_SH; void FOLD; void SONGKET;
