// The Malay kite, round 3 (25 Dec, rebuilt after Marwan's "not alive"): a young clean-shaven man in a calm sage baju Melayu,
// a plum songket samping at his hip, a folded tanjak; and a wau bulan bigger than he is, the second character, who acts first.
// Story: he wants to show everyone his kite; the kite wants to play; when he wins the tug of war it gives in all at once, he
// lands on his bottom, and then it swoops under him and carries him off laughing in the bowl of its crescent.
// Shape in plain black: a round moon kite (leaf wing sweeping up, a crescent opening upward, a spine joining them) and a slim man.
import { Lathe, View, fill, inside, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { footAt, bareDeep, bareFace, clothCuff } from '../kit/parts';
import { flat, mul, soft, turned, type Stance, type SuitPose } from '../kit/frame';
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
const S = 1.08;
const RED = '#EC4A3A', RED_SH = '#B8262A', RED_DK = '#8E1A20', RED_HI = '#FF9474', CREAM = '#FFF1D6', KINK = '#4A1410', BAMBOO = '#C8964C';
/** One ink weight for him and the kite: 1.9 of his units. */
const KW = (k = 1) => n((1.9 * k) / S);
const wingY = (u: number) => { const t = 1 - u * u, sw = -30 * u * u; return [-36 - 60 * Math.pow(t, 0.78) + sw, -36 + 13 * t + sw]; };
function wingPts(): P2[] {
  const top: P2[] = [], bot: P2[] = [];
  for (let j = 0; j <= 48; j++) { const u = -1 + j / 24, [a, b2] = wingY(u); top.push([126 * u, a]); bot.push([126 * u, b2]); }
  return [...top, ...bot.reverse()];
}
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, st = 4): P2[] => {
  const P: P2[] = []; for (let a = a0; st > 0 ? a <= a1 : a >= a1; a += st) { const r = (a * Math.PI) / 180; P.push([cx + rx * Math.cos(r), cy + ry * Math.sin(r)]); } return P;
};
const MOON_O = arc(0, 30, 92, 92, -42, 222), MOON_I = arc(0, -4, 70, 74, 222, -42, -4);
const FIN = 'M0,118C12,124 26,136 24,150C16,146 8,146 0,156C-8,146 -16,146 -24,150C-26,136 -12,124 0,118Z';
/** The paper: lit from the upper left, a soft dark side to the right and below, never a hard line. */
const PAPER = `<defs><linearGradient id="mkP" x1="-130" y1="-120" x2="130" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${RED_HI}"/><stop offset=".32" stop-color="${RED}"/><stop offset=".7" stop-color="${RED_SH}"/><stop offset="1" stop-color="${RED_DK}"/></linearGradient></defs>`;
/** A tassel: the cord from the wing tip in ink, a knot, a wrap and a soft brush of six threads. */
function tassel(d: number): string {
  const [, b2] = wingY(1), x = d * 124, y = b2 - 2, ky = y + 18, kx = x + d * 1.5;
  let brush = '';
  [[-6, 30], [-3.5, 34], [-1, 36], [1.5, 35], [4, 33], [6.5, 29]].forEach(([dx, L], j) => {
    const ex = kx + dx * 1.3 + d * 2, ey = ky + 8 + L;
    brush += `<path d="M${n(kx + dx * 0.5)},${n(ky + 7)}Q${n(kx + dx * 0.9 + d * 3)},${n(ky + 8 + L * 0.55)} ${n(ex)},${n(ey)}" fill="none" stroke="${j % 2 ? '#E8BE5E' : GOLD}" stroke-width="${KW(1.25)}" stroke-linecap="round"/>`;
  });
  return `<path d="M${x},${y}Q${n(x + d * 4)},${n(y + 9)} ${kx},${ky}" fill="none" stroke="${KINK}" stroke-width="${KW(1)}" stroke-linecap="round"/>` + brush
    + `<ellipse cx="${kx}" cy="${n(ky + 6)}" rx="4.6" ry="2.6" fill="${GOLD_SH}" stroke="${KINK}" stroke-width="${KW(0.8)}"/>`
    + `<circle cx="${kx}" cy="${ky}" r="4.2" fill="${GOLD}" stroke="${KINK}" stroke-width="${KW(0.8)}"/><circle cx="${n(kx - 1.4)}" cy="${n(ky - 1.4)}" r="1.4" fill="#FFE9A8"/>`;
}
/** The kite: wing, moon, spine, fin, one large flower on the wing, a thin cream border, bamboo showing through the paper. */
function kiteSvg(): string {
  const W = poly(soften(wingPts(), 3)), M = poly(soften([...MOON_O, ...MOON_I], 3));
  const petal = (a: number) => { const r = (a * Math.PI) / 180, x = Math.cos(r) * 13, y = -64 + Math.sin(r) * 13;
    return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="12" ry="7.4" transform="rotate(${a} ${n(x)} ${n(y)})" fill="${CREAM}"/>`; };
  const leafAt = (x: number, y: number, a: number, L: number) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s2 = Math.sin(r), W2 = L * 0.34;
    return `<path d="M${n(x)},${n(y)}Q${n(x + c * L / 2 - s2 * W2)},${n(y + s2 * L / 2 + c * W2)} ${n(x + c * L)},${n(y + s2 * L)}Q${n(x + c * L / 2 + s2 * W2)},${n(y + s2 * L / 2 - c * W2)} ${n(x)},${n(y)}Z" fill="${CREAM}"/>`; };
  const flower = [0, 72, 144, 216, 288].map((a) => petal(a - 90)).join('') + `<circle cx="0" cy="-64" r="8" fill="${GOLD}"/><circle cx="-2" cy="-66" r="3" fill="#FFE7A6"/>`
    + `<path d="M22,-64Q44,-74 64,-62M-22,-64Q-44,-74 -64,-62" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`
    + leafAt(36, -70, -30, 18) + leafAt(52, -68, 20, 16) + leafAt(-36, -70, 210, 18) + leafAt(-52, -68, 160, 16);
  // (the bamboo frame seen through the paper: the cross spar along the wing, a rib round the moon, a brace at each tip)
  const spar = wingPts().slice(0, 49).map(([x, y], j) => { const [, b2] = wingY(-1 + j / 24); return [x * 0.97, y + (b2 - y) * 0.62] as P2; });
  const ribs = `<g fill="none" stroke="#FFD2A8" stroke-opacity=".34" stroke-width="${KW(1.4)}" stroke-linecap="round"><path d="${poly(soften(spar, 4), false)}"/><path d="${poly(soften(arc(0, 14, 81, 83, -30, 210), 3), false)}"/><path d="M-118,-56L-96,-34M118,-56L96,-34"/></g>`;
  const wingBorder = `<path d="${W}" fill="none" stroke="${CREAM}" stroke-width="2.2" transform="translate(0 -1) scale(.93 .9) translate(0 -5)"/>`;
  const moonBorder = `<path d="${poly(soften(arc(0, 20, 84, 88, -30, 210), 3), false)}" fill="none" stroke="${CREAM}" stroke-width="2.2"/>`;
  const glow = `<path d="M-74,26Q-62,88 -6,102" fill="none" stroke="${RED_HI}" stroke-width="8" stroke-opacity=".4" stroke-linecap="round"/><path d="M-108,-60Q-62,-98 -4,-98" fill="none" stroke="${RED_HI}" stroke-width="8" stroke-opacity=".4" stroke-linecap="round"/>`;
  const ink = (d: string) => `<path d="${d}" fill="none" stroke="${KINK}" stroke-width="${KW()}" stroke-linejoin="round"/>`;
  const spine = `<path d="M0,-108V122" stroke="${KINK}" stroke-width="${n(4.6 + KW() * 2)}" stroke-linecap="round"/><path d="M0,-108V122" stroke="${BAMBOO}" stroke-width="4.6" stroke-linecap="round"/><path d="M-1.2,-100V-60M-1.2,-20V40" stroke="#EBC88E" stroke-width="1.4"/><path d="M-3,-30h6M-3,60h6" stroke="#8E5E26" stroke-width="1.2"/>`;
  const head = `<circle cx="0" cy="-110" r="10" fill="url(#mkP)"/><circle cx="-3" cy="-113" r="3.2" fill="${RED_HI}"/>` + ink(poly(oval(0, -110, 10, 10, 24)));
  const fin = `<path d="${FIN}" fill="url(#mkP)"/>` + inside(FIN, `<path d="M0,118V156" stroke="#FFD2A8" stroke-opacity=".3" stroke-width="${KW(1.4)}"/>`) + ink(FIN);
  const body = PAPER + `<path d="${M}" fill="url(#mkP)"/>` + inside(M, ribs + glow + moonBorder) + ink(M) + fin
    + `<path d="${W}" fill="url(#mkP)"/>` + inside(W, ribs + flower + wingBorder) + ink(W) + spine + head;
  return `<g transform="scale(${S})">${body}</g>`;
}
const TASSELS = `<g transform="scale(${S})">${tassel(-1)}${tassel(1)}</g>`;
/** Where the line ties onto the spine (kite units): in the gap between wing and moon. */
const TIE: P2 = [0, 2];
const KN = 12, LINE_SVG = `<path d="M0,-1.2L400,-0.9L400,0.9L0,1.2Z" fill="#3A2214"/>`;

// ---------- legs that bend forward (the kit's knee only bends one way): sitting on the ground and riding in the moon
/** Thigh and shin as their own pieces, each turned on its own bone by an angle channel (lt0/ls0, lt1/ls1: degrees in the
 *  picture, 0 right, 90 down, 180 left). Same widths and feet as the standing legs. */
const L1 = 64, L2 = 42;
function tube(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, ends = 7): P2[] {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L, P: P2[] = [];
  P.push([x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2]);
  for (let j = 1; j < ends; j++) { const a2 = (Math.PI * j) / ends; P.push([x1 + (nx * Math.cos(a2) + ux * Math.sin(a2)) * w1 / 2, y1 + (ny * Math.cos(a2) + uy * Math.sin(a2)) * w1 / 2]); }
  P.push([x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]);
  return P;
}
const LINK = (d: P2[], c: string, ink: string, w = 1.9, k = 3) => `<path d="${poly(soften(d, k))}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
/** The thigh, drawn pointing left from the hip (0, 0) to the knee (-L1, 0). */
function thighSvg(back: boolean): string {
  const c = back ? TROUSER.back! : TROUSER.c, ink = TROUSER.ink!;
  return LINK(tube(16, 0, -L1, 0, 32, 28), c, ink) + (back ? '' : `<path d="M8,-10Q-18,-12 -${L1 - 4},-9" fill="none" stroke="${TROUSER.hi}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`)
    + `<path d="M-${L1 - 8},10Q-${L1 - 2},6 -${L1 + 3},-1" fill="none" stroke="${TROUSER.sh}" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`;
}
/** The shin, drawn hanging down from the knee (0, 0) to the ankle (0, L2), the foot pointing left, as large as standing. */
function shinSvg(back: boolean): string {
  const ink = TROUSER.ink!, side: [number, number][] = [[-7, 190], [-8.6, 196], [-14.6, 199.4], [-18.4, 203.4], [-18, 207.2], [-13.4, 209.4], [-6, 209.8], [10, 209.4], [24, 209.4], [33, 209.2], [38.6, 207.6], [39.4, 204.6], [37, 202.4], [30, 201.8], [22, 200.2], [12, 197], [6, 193.4], [5, 190]];
  const at = ([z, y]: [number, number]): P2 => [-z * 0.96, y - 192 + L2 - 2];
  const footP = soften(side.map(at), 5), sole = soften(([[-19.5, 208], [-14, 213], [10, 213], [36, 212.6], [42.4, 210.2], [40, 207.6], [24, 209.4], [-6, 209.8], [-18.6, 206.4]] as [number, number][]).map(at), 4);
  const strap = soften(([[8, 196.6], [18, 199.8], [22, 210], [12, 210], [4, 199]] as [number, number][]).map(at), 3);
  const sk = back ? SKIN.sh! : SKIN.c, cloth = back ? TROUSER.back! : TROUSER.c;
  return LINK(footP, sk, SKIN.ink!, 1.9, 1) + LINK(sole, SOLE.c, SOLE.ink!, 1.6, 1) + LINK(strap, STRAP.c, STRAP.ink!, 1.4, 1)
    + LINK(tube(0, -6, 0, L2 - 4, 27, 23), cloth, ink) + `<path d="M-11.5,${L2 - 9}Q0,${L2 - 5} 11.5,${L2 - 9}" fill="none" stroke="${TROUSER.sh}" stroke-opacity=".4" stroke-width="2"/>`
    + (back ? '' : `<path d="M-8,0V${L2 - 14}" stroke="${TROUSER.hi}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`);
}

// ---------- the beats (held still for the stills; the film after they pass)
/** 1 Showing it off: weight on his back leg, hip pushed out, the front foot forward on its heel (toes up); the line hand up
 *  to the side, the other on his hip; chest up; his head turned to us, not to the kite. */
const SHOW: Pose = { a0: 214, b0: 236, u0: 52, f0: 46, w0: 0, a1: -8, b1: 104, u1: 52, f1: 46, s0: -6, s1: 0, px: -44, x0: -128, x1: -70, heel0: -62, heel1: 4, y0: -4, y1: 0, roll: 10, hp: 12, hr: -10, hy: 22, hh: -6, tall: 1.05, py: -2, bend: -10, bend2: -8, twist: 8, legK: 0, lt0: 214, ls0: 104, lt1: 234, ls1: 122 };
/** 2 The kite pulls first: yanked off his feet up toward it, both fists on the line, feet kicking out behind. */
const YANK: Pose = { a0: 236, b0: 230, u0: 66, f0: 56, w0: 0, a1: 172, b1: 238, u1: 46, f1: 44, w1: 0, s0: -8, s1: -8, px: -110, py: -40, roll: -30, bend: -6, bend2: -6, tall: 1.08, hp: 4, hr: 26, hy: -12, hh: 6, x0: -38, x1: 0, y0: -14, y1: -54, heel0: 34, heel1: 46, twist: 0, legK: 0, lt0: 214, ls0: 104, lt1: 234, ls1: 122 };
/** 3 Digs in: hips back and low, leaning away, heels gouging the ground with the toes up, both fists on the taut line. */
const DIG: Pose = { a0: 196, b0: 186, u0: 60, f0: 52, w0: 0, a1: 198, b1: 196, u1: 62, f1: 56, w1: 0, s0: 4, s1: 4, px: -50, py: 34, roll: 28, bend: 10, bend2: 8, tall: 0.9, hp: 6, hr: 10, hy: -16, hh: 6, x0: -160, x1: -110, y0: 0, y1: 0, heel0: -48, heel1: -40, twist: 0, legK: 0, lt0: 214, ls0: 104, lt1: 234, ls1: 122 };
/** 4 The kite gives in first: he sits down hard, knees up toward it, feet off the floor, hands propped behind him. */
const SAT: Pose = { a0: 228, b0: 236, u0: 48, f0: 42, w0: 0, a1: 30, b1: 52, u1: 40, f1: 34, w1: 0, s0: 0, s1: 0, px: -50, py: 48, roll: 14, bend: 8, bend2: 6, tall: 0.92, hp: -10, hr: 8, hy: -6, hh: -4, x0: -40, x1: -30, y0: 0, y1: 0, heel0: 0, heel1: 0, twist: 0, legK: 1, lk: 1.3, lt0: 206, ls0: 126, lt1: 196, ls1: 92 };
/** 5 Carried off: sitting in the bowl of the moon, leaning back, head back laughing, the knees over the rim and the shins
 *  hanging; one hand on the moon's edge, the other arm thrown up over the wing. */
const RIDE: Pose = { a0: 174, b0: 204, u0: 50, f0: 44, w0: 0, a1: -40, b1: -66, u1: 56, f1: 50, w1: 0, s0: 0, s1: -10, hp: -14, hr: 18, hy: 6, hh: -10, tall: 0.92, py: -150, bend: 10, bend2: 8, roll: 16, px: -150, heel0: 10, heel1: 10, x0: -260, x1: -230, y0: -150, y1: -160, twist: 0, legK: 1, lk: 1, lt0: 172, ls0: 92, lt1: 184, ls1: 102 };
/** He plants again and hauls: twisted, low, on the balls of his feet, hands one above the other on the line. */
const TUG: Pose = { ...SHOW, a0: 222, b0: 248, a1: -136, b1: 240, u1: 64, f1: 58, w1: 0, px: -48, py: 12, roll: 14, bend: 6, bend2: 4, tall: 0.96, twist: 20, x0: -132, x1: -36, y0: 0, y1: 0, heel0: -40, heel1: 30, hp: 10, hr: 8, hy: -14 };
/** The kite drags him: heels dug in, both feet sliding towards it, leaning back hard. */
/** The kite drags him: both hands on the line, sat back low, front heel dug in, back foot braced. */
const DRAG: Pose = { ...SHOW, a1: -132, b1: 238, u1: 64, f1: 58, w1: 0, px: -60, py: 26, roll: 22, bend: 8, bend2: 6, tall: 0.92, x0: -186, x1: -58, heel0: -60, heel1: -30, y0: 0, y1: 0, hp: 6, hr: 12, hy: -10, twist: 0, lt0: 200, ls0: 150, lt1: 250, ls1: 100 };
/** It wins a step: he stumbles towards it, the back foot off the floor, arms out straight. */
/** It wins a step: he pitches towards it, back foot kicked up, free arm flung back for balance. */
const STEP: Pose = { ...SHOW, a0: 206, b0: 208, a1: -24, b1: 320, u1: 52, f1: 46, px: -104, py: -10, roll: -26, bend: -4, bend2: -6, tall: 1.06, x0: -150, x1: -96, y0: 0, y1: -44, heel0: 10, heel1: 40, hp: -4, hr: -8, hy: 10, twist: -10 };
const CHUCKLE: Pose = { ...SHOW, hp: 18, hr: -16, hy: 16, roll: 12, bend: -12, y1: -14, x1: -60, py: 20 };
/** Landing: hips and back first, the head still up; then the head follows. */
const SATB: Pose = { ...SAT, py: 40, lt0: 228, lt1: 200, ls0: 140, ls1: 96, hp: -4, hr: 24, hy: -16, hh: 16, lk: 1.3, x0: -40, x1: -30, y0: -8, y1: -8, a1: 34, b1: 28, u1: 30, f1: 26, bend: 0, bend2: 0 };
/** The seat bounce: hips up a little, legs flying higher, the head still behind. */
const BOUNCE: Pose = { ...SAT, py: 22, y0: -26, y1: -26, x0: -40, x1: -30, bend: 0, bend2: 0, a1: 10, b1: 20, u1: 26, f1: 22, roll: 6, lt0: 246, lt1: 214, ls0: 150, ls1: 110, a0: 240, b0: 250, hp: 6, hr: 16, hy: -16, hh: 6 };
/** High in the air: stretched from the fists, legs trailing behind and paddling. */
const FLY: Pose = { ...YANK, a0: 226, b0: 228, u0: 56, f0: 48, a1: 230, b1: 228, u1: 76, f1: 66, px: -120, py: -250, roll: -42, bend: -10, bend2: -10, tall: 1.12, x0: 60, x1: 110, y0: -240, y1: -200, heel0: 60, heel1: 70, hp: 6, hr: 10 };
/** Wins a bit: one foot stamped back, chest up, a grin. */
const WIN: Pose = { ...DIG, px: -26, py: 26, roll: 22, x0: -150, x1: -30, heel1: -10, hy: -6, hr: 4 };
/** Heels slip forward again. */
/** He climbs the line hand over hand: near hand reaching far out, far fist pulled in to the chest, body hauled up. */
const CLIMB_A: Pose = { ...DIG, a0: 214, b0: 222, u0: 66, f0: 58, a1: 176, b1: 206, u1: 48, f1: 28, px: -40, py: 14, roll: 18, bend: 6, tall: 0.97, x0: -150, x1: -98, heel0: -40, heel1: -20, hy: -10, hr: 2 };
/** ...then the other way round: the far hand reaches past, the near fist comes in, he rises higher. */
const CLIMB_B: Pose = { ...DIG, a0: 168, b0: 210, u0: 46, f0: 28, a1: 210, b1: 220, u1: 66, f1: 60, px: -30, py: 0, roll: 10, bend: 2, tall: 1.02, x0: -138, x1: -80, heel0: -20, heel1: 10, y1: -10, hy: -4, hr: -6 };
const SLIP: Pose = { ...DIG, px: -74, py: 42, roll: 34, x0: -196, x1: -150, heel0: -60, heel1: -54 };
/** Up in a jolt: the rim hits his seat, legs and arms fly up. */
const POP: Pose = { ...RIDE, a0: 200, b0: 214, a1: -66, b1: -90, py: -96, px: -110, x0: -220, x1: -190, y0: -96, y1: -106, roll: 4, lt0: 196, lt1: 214, ls0: 122, ls1: 136, hp: -4, hr: 6 };
/** Tipped out: thrown forward, arms out. */
const TIP: Pose = { ...SHOW, a0: 196, b0: 212, a1: -20, b1: -40, u1: 50, f1: 44, px: -120, py: -110, roll: -26, x0: -170, x1: -110, y0: -110, y1: -70, heel0: 20, heel1: 20, legK: 0, hy: 8, hr: 6 };
/** Lands on one foot: knees give, the free arm swings out for balance, the other foot still up. */
/** A rival's bow to the kite: free arm swept back, head and chest dipped towards it, a cheeky grin. */
const WIPE: Pose = { ...SHOW, a0: 204, b0: 214, a1: -30, b1: -50, u1: 52, f1: 46, w1: 0, px: -70, py: 12, roll: -16, bend: -6, bend2: -10, tall: 0.95, x0: -150, x1: -30, y0: 0, y1: 0, heel0: -10, heel1: 30, hy: 18, hr: -22, hp: 16 };
const LAND: Pose = { ...SHOW, a0: 186, b0: 206, a1: -10, b1: 10, u1: 52, f1: 46, px: -92, py: 16, roll: -8, tall: 0.98, bend: 4, x0: -128, x1: 18, y0: 0, y1: -14, heel0: 6, heel1: 40, hy: 10, hr: 14, hp: 0, legK: 0 };
const T = { tug: 1.42, chuckle: 1.84, yank: 2.5, fly: 2.78, dig: 3.4, win: 3.95, slip: 4.45, slack: 4.95, fall: 5.12, bounce: 5.3, head: 5.48, scoop: 6.78, laugh: 6.98, rideOn: 7.1, rideOff: 8.9, tip: 8.95, land: 9.25, proud: 9.7, end: 10.6 };
const KO = 0.6;
const beats: Move[] = ([
  { at: -0.55, in: 0.25, feel: 'soft', to: { ...SHOW, b1: 210 } },
  { at: -0.3, in: 0.25, feel: 'soft', to: SHOW },
  { at: 0.15, in: 0.22, feel: 'snap', to: DRAG },
  { at: 0.95, in: 0.18, feel: 'snap', to: STEP },
  { at: T.tug, in: 0.16, feel: 'snap', to: TUG },
  { at: T.chuckle, in: 0.3, feel: 'soft', to: CHUCKLE },
  { at: T.yank, in: 0.22, feel: 'snap', to: YANK },
  { at: T.fly, in: 0.3, feel: 'soft', to: FLY },
  { at: T.dig, in: 0.22, feel: 'pop', to: DIG },
  { at: T.win, in: 0.18, feel: 'pop', to: CLIMB_A },
  { at: T.win + 0.34, in: 0.18, feel: 'pop', to: CLIMB_B },
  { at: T.win + 0.68, in: 0.18, feel: 'pop', to: { ...CLIMB_A, py: -6, tall: 1.02, roll: 14 } },
  { at: T.fall, in: 0.18, feel: 'snap', to: SATB },
  { at: T.bounce, in: 0.12, feel: 'soft', to: BOUNCE },
  { at: T.bounce + 0.12, in: 0.14, feel: 'snap', to: SAT },
  { at: T.head, in: 0.26, feel: 'pop', to: SAT },
  { at: T.scoop, in: 0.12, feel: 'snap', to: POP },
  { at: T.laugh, in: 0.3, feel: 'pop', to: RIDE },
  { at: T.tip, in: 0.22, feel: 'snap', to: TIP },
  { at: T.land, in: 0.14, feel: 'snap', to: LAND },
  { at: T.proud - 0.08, in: 0.2, feel: 'soft', to: WIPE },
  { at: T.proud + 0.22, in: 0.24, feel: 'soft', to: { ...WIPE, a1: -16, b1: -30, hr: -30, py: 16, bend2: -14 } },
  { at: T.proud + 0.5, in: 0.22, feel: 'pop', to: SHOW },
] as Move[]).map((m) => ({ ...m, at: m.at + KO }));
type KK = [number, number, number, number, number, number, number];
/** The kite's keys (loop seconds): x, y, tilt, wide, high, sag of the line. It acts first every time. */
const A: KK = [0, -292, -284, -4, 1, 1, 8];
const KEYS: KK[] = [A, [1.25, -292, -284, -4, 1, 1, 8], [1.33, -312, -308, -14, 0.96, 1.04, 0], [1.84, -296, -290, -6, 1, 1, 4], [2.32, -292, -284, -4, 1, 1, 6],
  [2.44, -330, -314, -28, 0.9, 1.08, 0], [2.8, -320, -520, -34, 0.9, 1.08, 0], [3.1, -330, -540, -30, 0.9, 1.08, 0], [3.42, -326, -274, -22, 0.9, 1.08, 0],
  [3.95, -310, -274, -18, 0.92, 1.06, 0], [4.45, -340, -264, -26, 0.9, 1.08, 0], [4.92, -336, -270, -24, 0.9, 1.08, 0],
  [5.02, -290, -244, 2, 1, 1, 34], [5.36, -250, -230, 26, 1, 1, 62], [5.9, -238, -242, 32, 1, 1, 62], [6.2, -150, -130, 60, 0.96, 1, 50],
  [6.45, 40, 170, 20, 1, 1, 30], [6.62, -20, 120, 4, 1.1, 0.98, 10], [6.8, -60, -50, -8, 1.1, 0.98, 0], [7.1, -156, -138, -6, 1.1, 0.98, 0], [8.9, -156, -138, -6, 1.1, 0.98, 0],
  [9.1, -180, -200, 34, 1.05, 1, 4], [9.6, -260, -254, 4, 1, 1, 8], [10.0, -292, -284, -4, 1, 1, 8], [10.6, -292, -284, -4, 1, 1, 8]];
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
function kiteAt(t: number): number[] {
  let j = 0; while (j < KEYS.length - 2 && KEYS[j + 1][0] <= t) j++;
  const a = KEYS[j], b = KEYS[j + 1], u = sm((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, i) => v + (b[i + 1] - v) * u);
}
/** The ride's rocking: 0 outside, a slow swing inside. */
const rockAt = (t: number) => (t < T.rideOn - 0.1 || t > T.rideOff + 0.1 ? 0 : sm((t - T.rideOn + 0.1) / 0.3) * sm((T.rideOff + 0.1 - t) / 0.3)) * Math.sin((2 * Math.PI * (t - T.rideOn)) / 1.2);
/** A jolt: a damped spring kicked at each tug. */
const kick = (t: number, at: number, k: number) => (t < at ? 0 : k * Math.exp(-(t - at) * 5) * Math.sin((t - at) * 16));
/** The wing bends in the wind and at every jolt; the tassels follow a little later. */
const bendAt = (t: number) => 0.35 * Math.sin((2 * Math.PI * t * 6) / T.end) + kick(t, 1.33, 0.7) + kick(t, 2.44, 1.2) + kick(t, 5.0, -0.9) + kick(t, 6.8, 0.9) + kick(t, 9.0, -0.8) + 0.4 * rockAt(t);
const wingBend = { by: 'bend', d: (q: V3): V3 => { const x = q[0] / (126 * S); return [0, -x * x * 22, 0]; } };
const tasselSwing = { by: 'tsw', d: (q: V3): V3 => { const d = Math.max(0, Math.min(1, (q[1] / S + 64) / 44)); return [d * d * 22 * Math.sign(q[0]), -d * 3, 0]; } };
export const malay6: Costume = {
  id: 'malay6', who: { body: 0, skin: SKIN_I, hair: 1, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F4C9F0', at: [-140, -78], high: 720 },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -40, 0])[0] }, peakB: { on: 'cap', at: F.inHead(HINGE)[0] }, kiteB: { on: 'world', at: [0, 0, 0] }, thB0: { on: 'world', at: [0, 0, 0] }, thB1: { on: 'world', at: [0, 0, 0] }, shB0: { on: 'world', at: [0, 0, 0] }, shB1: { on: 'world', at: [0, 0, 0] } }; },
  body(f, F, k) {
    const v = F.view, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far, W: [number, number, number] = [21, 19, 17.5];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const sleeve = (i: 0 | 1): Piece[] => !i ? openArm(k, i, W, SILK, -1) as Piece[] : [...inkArm(k, i, W, SILK, { name: `ink${i}` }), k.arm(i, W, SILK, { band: [2.6, 13], name: `arm${i}` })];
    const end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 18, SILK.ink!, bend(i)), ...cuffLine(k, i, 16.5, SILK), clothCuff(k, i, { tone: SILK2, trim: GOLD, w: [14, 17.5], long: 14, back: 10 })];
    const hand = (i: 0 | 1, side: 1 | -1) => k.hand(i, { side, tone: HTONE, shapes: { hip: HANDS.hip } });
    // ---- the baju: a stand-up collar with a gold edge, three gold buttons, two soft folds where the sleeve pulls
    const placket: P2[] = [[-2, 54], [-2, 100]], buttons = [62, 76, 90].map((y) => fill(BAJU.decal(-2, y, oval(0, 0, 3.2, 3.2, 16), v), GOLD)).join('');
    const folds = [[[-56, 74], [-60, 90], [-56, 104]], [[50, 76], [56, 92], [52, 104]]].map((q) => BAJU.fold(q as P2[], v, 4));
    const baju = mass([BAJU.outline(v, 46, 140)], SILK, { ...lit(round(BAJU, v, 0.36), 'cloth', SILK, { k: 0.8 }), cast: [shade, ...folds], marks: fill(folds.join(''), SILK.ink!, ' fill-opacity=".35"'), over: line(BAJU.line(placket, v), GOLD, 1.6) + buttons });
    const COL = new Lathe([[42, 23, 21], [53, 25, 23]]), coll = mass([COL.outline(v)], SILK, { dx: -3, dy: 0, over: line(COL.ring(() => 43, v), GOLD, 3.2) + line(COL.ring(() => 50, v), GOLD, 1.4) });
    // ---- the samping: plum songket, a broad gold band near its hem, the wrap's edge down the front, a few big gold lozenges
    const bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
    const dia = (r: number, q: number): P2[] => [[0, -r], [q, 0], [0, r], [-q, 0]];
    let loz = '';
    for (const [y, off] of [[120, 0], [133, 15]] as [number, number][]) for (let i = 0; i < 12; i++) { const t = i * 30 + off + 10; if (SAMPING.face(t, y, v) > 0.3) loz += fill(SAMPING.decal(t, y, dia(4.6, 3.4), v), GOLD) + fill(SAMPING.decal(t, y, dia(1.6, 1.2), v), SONGKET.c); }
    for (let i = 0; i < 24; i++) { const t = i * 15 + 4; if (SAMPING.face(t, 143, v) > 0.3) loz += fill(SAMPING.decal(t, 143, [[0, -4.2], [3, 1.6], [-3, 1.6]], v), GOLD); }
    const band = SAMPING.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 147]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, 154])], v);
    const wrapEdge = SAMPING.line(soften([[-26, 112], [-22, 130], [-18, 146], [-16, 159]], 6), v);
    const sfold = [SAMPING.fold([[30, 122], [34, 140], [32, 158]], v, 4.4), SAMPING.fold([[-60, 124], [-64, 142], [-62, 158]], v, 4.4)];
    const samp = mass([SAMPING.outline(v, bow(110, 1.5), bow(161, 2.5))], SONGKET, { ...lit(round(SAMPING, v, 0.4), 'cloth', SONGKET, { k: 0.7 }), cast: sfold, over: loz + fill(band, GOLD, ' fill-opacity=".92"') + line(wrapEdge, GOLD, 2.6) + line(SAMPING.ring(bow(110.5, 1.5), v), GOLD, 2.6) });
    return [
      ...k.floor({ rx: 70 }),
      { name: 'kite', svg: kiteSvg(), on: 'kiteB', placed: true, cell: 12, box: [-290, -256, 580, 600], deep: () => -2000, morph: [wingBend] },
      { name: 'tassels', svg: TASSELS, on: 'kiteB', placed: true, cell: 6, box: [-215, -120, 430, 120], deep: () => -1999, morph: [wingBend, tasselSwing] },
      k.ribbon('kline', LINE_SVG, { long: 400, wide: 4, n: KN, cols: 60, always: true }),
      ...hand(far, 1), ...sleeve(far), ...end(far),
      ...[trouser(k, far), foot(k, far), trouser(k, near), foot(k, near)].map((q) => ({ ...(q as object), when: { by: 'legK', is: 0 } } as Piece)),
      ...([far, near] as (0 | 1)[]).flatMap((i) => [
        { name: `lowS${i}`, svg: shinSvg(i === far), on: `shB${i}`, placed: true, cell: 4, box: [-50, -20, 80, 80], when: { by: 'legK', is: 1 }, deep: () => -600 + i } as Piece,
        { name: `upT${i}`, svg: thighSvg(i === far), on: `thB${i}`, placed: true, cell: 4, box: [-84, -22, 104, 44], when: { by: 'legK', is: 1 }, deep: () => -590 + i } as Piece]),
      { name: 'neck', svg: fill(new Lathe([[36, 17, 17], [56, 19, 18]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'baju', svg: baju, on: (p: V3) => F.trunk(p[1]), deep: deepLathe(BAJU, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'samping', svg: samp, on: F.robe(0.3), deep: deepLathe(SAMPING, v), cell: 3 },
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
    open: KO, loop: T.end, base: { bend: 0, tsw: 0, lk: 1, legK: 0, lt0: 214, ls0: 104, lt1: 234, ls1: 122 }, beats,
    faces: {
      show: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer' } },
      oop: { xp: 'wow', gaze: [-1, -0.6], act: { mouth: 'gasp' } },
      chuckle: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      yank: { xp: 'wow', gaze: [-1, -0.8], act: { mouth: 'gasp' } },
      oops: { xp: 'happy', gaze: [1, 0.3], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0, 0], arch: -0.2, shut: true } } },
      grin: { xp: 'happy', gaze: [-1, -0.3], act: { mouth: 'grit' } },
      dig: { xp: 'wow', gaze: [-1, -0.4], act: { mouth: 'grit', lids: { l: [1, 0.6], r: [0.6, 1], arch: 0, shut: true }, low: [0.9, 0.9] } },
      sat: { xp: 'wow', gaze: [-1, -0.3], act: { mouth: 'gasp' } },
      puzzled: { xp: 'wow', gaze: [-1, -0.7] },
      laugh: { xp: 'happy', gaze: [0, -0.3], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
    },
    mood: ([[0, 'show'], [T.tug - 0.02, 'oop'], [T.chuckle, 'chuckle'], [T.yank - 0.12, 'show'], [T.yank - 0.04, 'yank'], [T.dig - 0.05, 'dig'], [T.win, 'grin'], [T.win + 0.34, 'dig'], [T.win + 0.68, 'grin'], [T.slack + 0.06, 'sat'], [5.8, 'puzzled'], [T.scoop - 0.02, 'oop'], [T.laugh, 'laugh'], [T.tip - 0.02, 'oop'], [T.land + 0.05, 'yank'], [T.proud - 0.3, 'oops'], [T.proud + 0.1, 'chuckle'], [T.proud + 0.45, 'show'], [T.end, 'show']] as [number, string][]).map(([a, f]) => [a + KO, f] as [number, string]),
    hands: ([[[0, 'fist'], [T.end, 'fist']], [[0, 'hip'], [0.12, 'fist'], [T.chuckle + 0.1, 'hip'], [T.yank, 'fist'], [T.fall, 'flat'], [T.scoop, 'open'], [T.proud - 0.1, 'open'], [T.proud + 0.6, 'hip'], [T.end, 'hip']]] as [number, string][][]).map((h) => h.map(([a, f]) => [a + KO, f] as [number, string])) as never,
    play({ t, C }) {
      const u = Math.max(0, t - KO) % T.end;
      if (u > T.yank + 0.15 && u < T.dig + 0.05) { const k = sm((u - T.yank - 0.15) / 0.15) * sm((T.dig + 0.05 - u) / 0.15); C.y0 += k * 26 * Math.sin(u * 17); C.y1 += k * 26 * Math.sin(u * 17 + 2.2); C.x0 += k * 18 * Math.cos(u * 17); C.x1 += k * 18 * Math.cos(u * 17 + 2.2); const sw = k * 40 * Math.sin((2 * Math.PI * (u - T.fly)) / 0.9); C.px += sw; C.x0 += sw; C.x1 += sw; C.roll += sw * 0.25; }
      if (u > T.dig + 0.2 && u < T.slack && u < T.win) { const d = u - (T.dig + 0.2), sh = 2.4 * Math.sin(u * 57) * sm(d / 0.1); C.px += sh - d * 16; C.x0 += -d * 16; C.x1 += -d * 16; C.roll += sh * 0.5; C.hr += sh * 0.6; }
      const rk = rockAt(u), ph = (2 * Math.PI * (u - T.rideOn)) / 1.2, inR = Math.abs(rk) > 0 || (u > T.rideOn - 0.1 && u < T.rideOff + 0.1) ? 1 : 0;
      const lag = rockAt(u - 0.18); C.px += lag * 16; C.py += -Math.abs(lag) * 5; C.roll += lag * 12; C.hr += -rockAt(u - 0.3) * 8; C.a1 += lag * 22; C.b1 += rockAt(u - 0.3) * 30;
      if (inR) { C.ls0 += 18 * Math.sin(ph - 0.6); C.ls1 += 18 * Math.sin(ph - 1.3); }
    },
    own(q: Now) {
      const { t, P, L, C, p, F } = q, u = Math.max(0, t - KO) % T.end, rk = rockAt(u), [x0k, y, r0, sx, sy, sag] = kiteAt(u), x = x0k + rk * 14, r = r0 + rk * 12, R = mul(turned(r), [sx, 0, 0, 0, sy, 0, 0, 0, 1]);
      p.bend = bendAt(u); p.tsw = Math.max(-1.4, Math.min(1.4, -bendAt((u + T.end - 0.2) % T.end) * 0.9 + rk * 0.6));
      P.kiteB = mat(R, [x, y, 0]);
      p.legK = Math.round(C.legK ?? 0);
      for (const i of [0, 1] as const) {
        const h = flat(place(P.pelvis, F.pelvis, F.hip[i])), at = C[`lt${i}`] ?? 214, as = C[`ls${i}`] ?? 104, r = (at * Math.PI) / 180, hx = h[0] + (i ? 6 : -4), hy = h[1] + 8;
        const lk = C.lk ?? 1;
        P[`thB${i}`] = mat(mul(turned(at - 180), [lk, 0, 0, 0, 1, 0, 0, 0, 1]), [hx, hy, 0]);
        P[`shB${i}`] = mat(turned(as - 90), [hx + Math.cos(r) * L1 * lk, hy + Math.sin(r) * L1 * lk, 0]);
      }
      const tie: V3 = [x + (R[0] * TIE[0] + R[1] * TIE[1]) * S, y + (R[3] * TIE[0] + R[4] * TIE[1]) * S, 0];
      const H = P.hand0, fb = ((C.b0 ?? 236) * Math.PI) / 180, fist: V3 = [H[9] + Math.cos(fb) * 17, H[10] + Math.sin(fb) * 17, 0];
      const H1 = P.hand1, gb = ((C.b1 ?? 0) * Math.PI) / 180, fist1: V3 = [H1[9] + Math.cos(gb) * 17, H1[10] + Math.sin(gb) * 17, 0], two = (u > T.yank && u < T.slack) || (u > 0.36 && u < 0.96) || (u > T.tug + 0.2 && u < T.chuckle - 0.04);
      L.kline = Array.from({ length: KN }, (_, j): V3 => { const up = (u > T.fly - 0.1 && u < T.dig - 0.1) || (u > T.win && u < T.slack && fist1[1] < fist[1]), lo = up ? fist1 : fist, hi = up ? fist : fist1; if (two && j === 0) return hi; const v = two ? (j - 1) / (KN - 2) : j / (KN - 1); return [lo[0] + (tie[0] - lo[0]) * v, lo[1] + (tie[1] - lo[1]) * v + Math.sin(Math.PI * v) * sag, 0]; });
    },
  },
};
void soft; void rope; void WIN; void SLIP; void GOLD_SH; void FOLD; void SONGKET;
