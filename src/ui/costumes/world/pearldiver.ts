// The pearl diver (outfit, man). One shape in plain black: a lean man with a fat coil of rope slung across him from one
// shoulder, a round net basket swinging at his hip, a small white cap. Navy cotton, rope tan, white; nothing else but the
// pearl.
// It arrives the way a diver comes back to the boat: hauled up from under the frame on his rope, cheeks still full of the
// breath he took down there, his nose clipped. He lands, and still holds it; then it all comes out at once.
// Its joke: he finds the pearl, and to show what kind of diver he is he clips his nose and takes one more breath. He holds
// it. And holds it. Far too long. Then out it bursts, and he grins it off.
import { Egg, Lathe, View, fill, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const NAVY: Tone = { c: '#25447A', sh: '#0F1D45', op: 0.5, hi: '#4A70B0' }, ROPE: Tone = { c: '#D29A55', sh: '#7A4A1E', op: 0.45, hi: '#F0C07A' };
const WHITE: Tone = { c: '#FBF6EC', sh: '#9AA7C4', op: 0.32, hi: '#FFFFFF' }, SHELL: Tone = { c: '#8C8A7E', sh: '#3E3A34', op: 0.45, hi: '#BDB9A8' };
const SKIN_I = 2, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };
const STRAND = '#9A6430', CLIP = '#3A2418', n = (x: number) => Math.round(x * 100) / 100;

/** The tunic: lean, straight, to the middle of his thigh. */
const TUNIC = new Lathe([[48, 24, 23], [60, 38, 32], [76, 48, 39], [96, 47, 39], [116, 44, 37], [136, 46, 38], [152, 49, 40], [164, 51, 41], [167, 49, 39]]);
const HEMY = 164, DEG = 24;

/** How he stands: a lean on his back leg, chest out, thumb hooked in the coil, the other hand on the basket. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 11, chest: -7, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-40, 84, 0], e: [-80, 122, 22], h: [-22, 104, 52] }, { s: [40, 84, 0], e: [72, 114, 2], h: [44, 136, 40] }],
  legs: [[[-22, 138, 2], [-32, 168, 10], [-38, 199, 10]], [[22, 138, 0], [30, 168, 6], [36, 199, -4]]], feet: [{ yaw: 40 }, { yaw: 14 }],
  head: { turn: -10, tilt: -6, y: -1, gaze: [0.15, 0] },
} };

// ---------- the pieces
/** The coil: three turns of thick rope from his right shoulder across to his left hip, round over the back. */
function coil(v: View): { front: string; back: string } {
  const strand = (dy: number, out: number) => { const P: P2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, th = mix(-62, 64, u), y = mix(66, 132, u) + dy + 5 * Math.sin(u * Math.PI); P.push(v.at(TUNIC.pt(th, y, out + 3 * Math.sin(u * Math.PI)))); } return P; };
  let front = '';
  for (const [dy, o] of [[-8, 7], [0, 9], [8, 7]]) {
    const P = soften(strand(dy, o), 2), W = P.map(() => 5.4), R = rope(P, W, true);
    const twist = P.filter((_, i) => i % 3 === 1).map((p, i) => { const q = P[Math.min(P.length - 1, i * 3 + 2)], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + 0.9; return `M${n(p[0] - Math.cos(a) * 4.4)},${n(p[1] - Math.sin(a) * 4.4)}L${n(p[0] + Math.cos(a) * 4.4)},${n(p[1] + Math.sin(a) * 4.4)}`; }).join('');
    front += mass([R], ROPE, { dx: -2, dy: -3, over: line(twist, STRAND, 2.2) });
  }
  // (where the turns are bound together at his chest)
  const [bx, by] = v.at(TUNIC.pt(-22, 82, 12)), bind = poly(oval(bx, by, 6.5, 15, 24, -28));
  front += mass([bind], { ...ROPE, c: '#B97E3E' }, { dx: -2, dy: -2, over: line(`M${n(bx - 5)},${n(by - 6)}l10,-4M${n(bx - 5)},${n(by + 1)}l10,-4M${n(bx - 5)},${n(by + 8)}l10,-4`, STRAND, 2) });
  const back = [[-4], [6]].map(([dy]) => { const P: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12, th = mix(-62, -150, u), y = mix(66, 100, u) + dy; P.push(v.at(TUNIC.pt(th, y, 8))); } return mass([rope(soften(P, 2), P.map(() => 5), true)], ROPE, { dx: -2, dy: -2 }); }).join('');
  return { front, back };
}
/** The basket: a round bag of net, a thick rope rim, two shells showing over it. Drawn round its hanging place `a`, its bottom `b`. */
function basket(a: P2, b: P2): string {
  const h = b[1] - a[1], w = 25, P: P2[] = soften([[a[0] - w * 0.78, a[1] + 3], [a[0] - w, a[1] + h * 0.45], [a[0] - w * 0.72, a[1] + h * 0.85], [b[0], b[1] + 3], [a[0] + w * 0.8, a[1] + h * 0.85], [a[0] + w * 1.04, a[1] + h * 0.45], [a[0] + w * 0.8, a[1] + 3]], 6);
  const net: string[] = [];
  for (let k = -4; k <= 4; k++) { net.push(`M${n(a[0] + k * 10 - 14)},${n(a[1] + 4)}L${n(a[0] + k * 10 + 14)},${n(b[1])}`, `M${n(a[0] + k * 10 + 14)},${n(a[1] + 4)}L${n(a[0] + k * 10 - 14)},${n(b[1])}`); }
  const mouth = poly(oval(a[0], a[1] + 2, w * 0.82, 6.5, 28)), rim = rope(soften([[a[0] - w * 0.86, a[1] + 2], [a[0], a[1] + 8.4], [a[0] + w * 0.86, a[1] + 2]], 6), [4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4], true);
  const shells = [[-9, -2, -20], [8, -4, 18]].map(([dx, dy, r]) => mass([poly(oval(a[0] + dx, a[1] + dy, 10, 7.5, 24, r))], SHELL, { dx: -2, dy: -2, over: line(`M${n(a[0] + dx - 6)},${n(a[1] + dy)}Q${n(a[0] + dx)},${n(a[1] + dy - 5)} ${n(a[0] + dx + 6)},${n(a[1] + dy)}`, '#5A564C', 1.6) })).join('');
  const body = poly(P);
  return fill(mouth, '#3A2410') + shells + mass([body], { ...ROPE, c: '#C08A48' }, { dx: -6, dy: -4, over: `<clipPath id="bkN"><path d="${body}"/></clipPath><g clip-path="url(#bkN)">${line(net.join(''), STRAND, 2.4)}</g>` }) + mass([rim], ROPE, { dx: -1.5, dy: -2 });
}
/** The oyster in his hand, shut (rough, grey-brown) or open on its pearl. `o`: its middle. */
function oyster(o0: P2, open: boolean): string { return `<g transform="translate(${n(o0[0])} ${n(o0[1])}) scale(1.45) translate(${n(-o0[0])} ${n(-o0[1])})">${oyster1(o0, open)}</g>`; }
function oyster1(o: P2, open: boolean): string {
  const lip = (s: number) => poly(soften([[o[0] - 17, o[1]], [o[0] - 13, o[1] - 9 * s], [o[0] - 2, o[1] - 12 * s], [o[0] + 11, o[1] - 10 * s], [o[0] + 18, o[1] - 2 * s], [o[0] + 17, o[1]]], 6));
  const ribs = (s: number) => [-9, -2, 6].map((x) => `M${n(o[0] + x)},${n(o[1] - 1 * s)}L${n(o[0] + x * 1.25)},${n(o[1] - 10 * s)}`).join('');
  if (!open) return mass([lip(1), lip(-0.7)], SHELL, { dx: -2, dy: -2, over: line(ribs(1) + ribs(-0.7), '#5A564C', 1.8) });
  const top = poly(soften([[o[0] - 17, o[1] - 2], [o[0] - 12, o[1] - 20], [o[0] + 2, o[1] - 27], [o[0] + 14, o[1] - 21], [o[0] + 18, o[1] - 4]], 6));
  const inner = poly(oval(o[0] + 1, o[1] - 1, 14.5, 5.6, 24)), pearl = poly(oval(o[0] + 1, o[1] - 3.5, 5.6, 5.6, 20));
  return mass([top], SHELL, { dx: -2, dy: -2, over: line(`M${n(o[0] - 8)},${n(o[1] - 4)}L${n(o[0] - 6)},${n(o[1] - 20)}M${n(o[0] + 4)},${n(o[1] - 4)}L${n(o[0] + 6)},${n(o[1] - 22)}`, '#5A564C', 1.8) })
    + mass([lip(-0.8)], SHELL, { dx: -2, dy: -2 }) + fill(inner, '#E9E2EC') + mass([pearl], { c: '#FFFDF8', sh: '#B8AFC8', op: 0.5 }, { dx: -1.6, dy: -1.6 }) + `<circle cx="${n(o[0] - 0.8)}" cy="${n(o[1] - 5.4)}" r="1.6" fill="#FFFFFF"/>`;
}
/** The glint off the pearl: four long soft points. */
const glint = (o: P2) => `<path d="M${n(o[0])},${n(o[1] - 26)}L${n(o[0] + 3.2)},${n(o[1] - 3.2)}L${n(o[0] + 26)},${n(o[1])}L${n(o[0] + 3.2)},${n(o[1] + 3.2)}L${n(o[0])},${n(o[1] + 26)}L${n(o[0] - 3.2)},${n(o[1] + 3.2)}L${n(o[0] - 26)},${n(o[1])}L${n(o[0] - 3.2)},${n(o[1] - 3.2)}Z" fill="#FFFFFF" fill-opacity=".95"/>`;
/** The haul rope: straight up out of the frame from his fist. */
const HAUL = (at: V3) => { let tw = ''; for (let y = -1300; y < 30; y += 11) tw += `M-4.6,${y}L4.6,${y + 7}`; return `<g transform="translate(${n(at[0])} ${n(at[1])})"><rect x="-5.2" y="-1300" width="10.4" height="1330" fill="${ROPE.c}"/><rect x="1.8" y="-1300" width="3.4" height="1330" fill="${ROPE.sh}" fill-opacity=".45"/>` + line(tw, STRAND, 2) + '</g>'; };

/** His cap: a small round white one, a band of tan stitching. */
function cap(v: View) {
  const C = new Lathe([[-70, 0, 0, 0, -4], [-68.5, 22, 25, 0, -4], [-64, 36, 40, 0, -4], [-56, 46, 52, 0, -4], [-45, 52, 58, 0, -4], [-33, 54.5, 61, 0, -4], [-28, 54, 60.5, 0, -4]]);
  const band = line(C.ring(() => -36, v), ROPE.c, 3) + line(C.ring(() => -40.5, v), ROPE.c, 2);
  const dots = Array.from({ length: 18 }, (_, i) => -180 + i * 20).map((t) => C.face(t, -52, v) > 0.15 ? fill(C.decal(t, -52, [[0, -3], [3, 0], [0, 3], [-3, 0]], v), ROPE.c) : '').join('');
  return { svg: mass([C.outline(v)], WHITE, { dx: -6, dy: -5, over: band + dots }), out: C.outline(v) };
}
/** A trouser leg as seen: loose white cotton from the hip to below the knee, rolled there; the bare shin under it. */
function legOutline(v: View, [h, k, a]: P3[], to: number): { cloth: P2[]; shin: P2[]; roll: P2 } {
  const H = v.at(h), K = v.at(k), A = v.at(a), side = (p: P2, q: P2, w: number, s: number): P2 => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * w * s, p[1] + (dx / l) * w * s]; };
  const E: P2 = [mix(K[0], A[0], to), mix(K[1], A[1], to)];
  const cloth = soften([side(H, K, 23, 1), side(K, E, 21, 1), side(E, K, -18, -1), side(E, K, 18, -1), side(K, E, -21, -1), side(H, K, -23, 1)], 6);
  const shin = soften([side(E, A, 11, 1), side(A, E, -9, -1), side(A, E, 9, -1), side(E, A, -11, 1)], 4);
  return { cloth, shin, roll: E };
}

// ---------- the scene
const OPEN = 2.45, LOOP = 8.2, O = OPEN;
/** Its moments. */
const T = { land: 1.05, peek: 1.3, gasp: 1.62, home: 2.0, show: O + 0.75, squint: O + 1.4, pop: O + 1.95, away: O + 2.95, clip: O + 3.3, draw: O + 3.75, hold: O + 4.15, dart: O + 4.7, shake: O + 5.4, burst: O + 6.3, grin: O + 6.95, back: O + 7.45 };
/** Hauled: one fist up on the rope over him, the other arm hanging, his legs trailing. */
const HAUL_P: Pose = { pin0: 0, a0: 252, b0: 266, a1: 62, b1: 18, f1: 46, s0: -16, s1: 6, hp: 10, hr: -6, hy: 0, hh: -4, tall: 1.05, bend: 2, bend2: -3, press: 0, heel0: 30, heel1: 22, puff: 1, clip: 1, haul: 1, roll: -3 };
/** All the breath out: arms thrown wide, the head back, up on his toes. */
const GASP: Pose = { haul: 0, a0: 205, b0: 232, a1: -24, b1: -58, f1: 46, s0: -9, s1: -9, hp: 14, hr: 4, hy: 0, hh: -8, tall: 1.1, py: -8, press: -0.02, bend: -6, bend2: -6, heel0: 18, heel1: 18, puff: 0, clip: 0, roll: 2 };
/** Showing it: the oyster up beside his shoulder, flat on his palm; a sly look to us. */
const SHOW: Pose = { a1: 4, b1: -62, f1: 46, s1: -6, hy: 10, hr: 6, hp: 2, hh: 0, py: 0, tall: 1.01, bend2: -3, roll: 2, px: -3, oy: 1 };
/** Is there one? Leaning in to it, the eyes narrow. */
const SQUINT: Pose = { a1: 12, b1: -48, hy: 22, hr: 10, hp: -10, hh: 6, bend: 5, bend2: 6, px: 4, py: 5, tall: 0.97, roll: 4 };
/** There is: up high, up on his toes. */
const POP: Pose = { open: 1, a1: -42, b1: -86, s1: -14, hy: 14, hr: -4, hp: 14, hh: -6, bend: -6, bend2: -6, px: -2, py: -10, tall: 1.08, press: -0.02, heel0: 16, heel1: 20, roll: -3 };
/** The breath: a hand on his nose clip, the other arm up as if to dive, chest up, cheeks full, up on his toes. */
const DRAW: Pose = { a0: 150, b0: 285, f0: 40, a1: -30, b1: -80, f1: 46, s0: -14, s1: -14, hp: 8, hr: 0, hy: 0, hh: -6, tall: 1.1, py: -6, press: -0.03, bend: -6, bend2: -7, heel0: 12, heel1: 12, puff: 1, roll: 0, px: 0 };
/** Holding it: everything locked, a little lower. */
const HOLD: Pose = { tall: 1.06, py: -2, hp: 4, hh: -4, heel0: 0, heel1: 0, s0: -12, s1: -12 };
/** All out at once: folded over, hands on his knees. */
const BURST: Pose = { puff: 0, clip: 0, a0: 104.54361070840716, b0: 335.8645, f0: 49.8078579888075, a1: 2, b1: 86, f1: 22, s0: 6, s1: 6, hp: -14, hr: -4, hy: 4, hh: 10, tall: 0.9, py: 16, press: 0.06, bend: 16, bend2: 10, heel0: 0, heel1: 0, roll: 0 };
/** Grinning it off: up again, the head on one side, a shrug. */
const GRIN: Pose = { a0: 104.54361070840716, b0: 335.8645, f0: 49.8078579888075, a1: -20, b1: -112, f1: 46, s0: -10, s1: -12, hp: 4, hr: 12, hy: 14, hh: 2, tall: 1.01, py: 2, press: 0, bend: -2, bend2: -3, roll: 3 };
/** The near arm home from high: elbow down first, the forearm short, so the hand passes under the face. */
const folds = (at: number): Move[] => [{ at: at + 0.001, in: 0.14, feel: 'soft', to: { a0: 112, f0: 32 } }, { at: at + 0.15, in: 0.2, feel: 'pop', to: { a0: 104.54361070840716, f0: 49.8078579888075 } }];

const beats: Move[] = [
  // ---- the opening: hauled up from below on the rope, in pulls; he lands, still holding his breath; then out it comes
  { at: 0, in: 0.001, feel: 'soft', to: { ...HAUL_P, up: -430 } },
  { at: 0.002, in: T.land, feel: 'soft', to: { up: 0 } },
  { at: T.land - 0.04, in: 0.12, feel: 'snap', to: { press: 0.07, py: 10, heel0: 0, heel1: 0, tall: 0.95, hp: -4, hh: 6 } },
  { at: T.land + 0.12, in: 0.22, feel: 'pop', to: { press: 0.01, py: 2, tall: 1.02, hp: 4, hh: -2 } },
  { at: T.peek, in: 0.14, feel: 'soft', to: { hy: 16, hr: 4 }, lag: leads(0, 0, 0) },
  { at: T.peek + 0.16, in: 0.14, feel: 'soft', to: { hy: -12, hr: -4 } },
  { at: T.gasp - 0.12, in: 0.1, feel: 'soft', to: { press: 0.05, py: 8, tall: 0.96, hp: -6, hh: 6, hy: 0 } },
  { at: T.gasp, in: 0.001, feel: 'snap', to: { clip: 0 } },
  { at: T.gasp, in: 0.2, feel: 'snap', to: GASP, lag: leads(0, 0.02, 0.03) },
  { at: T.home, in: 0.38, feel: 'pop', to: 'rest', lag: leads(0.02, 0, 0.05) }, ...folds(T.home),
  // ---- the round: the pearl
  { at: T.show, in: 0.32, feel: 'pop', to: SHOW, lag: leads(0.05, 0, 0) },
  { at: T.squint, in: 0.34, feel: 'soft', to: SQUINT },
  { at: T.pop - 0.08, in: 0.08, feel: 'soft', to: { py: 9, tall: 0.95, press: 0.04 } },
  { at: T.pop, in: 0.2, feel: 'snap', to: POP, lag: leads(0, 0.02, 0) },
  { at: T.away, in: 0.32, feel: 'soft', to: { a1: 29.012303546972053, b1: 78.9237964459909, f1: 17.548898578811077, s1: 0, hy: -4, hr: -4, hp: 0, hh: 0, bend: 0, bend2: 0, px: 0, py: 0, tall: 1, press: 0, heel0: 0, heel1: 0, roll: 0, open: 0, oy: 0 } },
  // ---- one more breath, to show what a diver is
  { at: T.clip, in: 0.22, feel: 'soft', to: { a0: 150, b0: 285, f0: 40, hy: 8, hp: 4 } },
  { at: T.draw, in: 0.4, feel: 'soft', to: DRAW, lag: leads(0, 0.03, 0.05) },
  { at: T.hold, in: 0.3, feel: 'soft', to: HOLD },
  { at: T.burst - 0.06, in: 0.06, feel: 'soft', to: { tall: 1.09, py: -5 } },
  { at: T.burst, in: 0.2, feel: 'snap', to: BURST, lag: leads(0, 0, 0.04) },
  { at: T.grin, in: 0.34, feel: 'pop', to: GRIN, lag: leads(0.05, 0, 0.03) },
  { at: T.back, in: 0.36, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
];

/** Where his fist holds the rope, the oyster sits, the clip goes, the drips fall from. */
const SPOTS = (F: Frame) => {
  const hand = (i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * (i ? 28 : 20), w[1] + Math.sin(a) * (i ? 28 : 20), 0]; };
  return { fist: hand(0), palm: hand(1), cap: F.inHead([0, -40, 0])[0], nose: F.inHead([16, 14, 52])[0] };
};

export const pearldiver: Costume = {
  id: 'pearldiver', who: { body: 0, skin: SKIN_I, hair: 1, beard: 2 }, stance: STANCE, heads: [0, 32], swaps: [15],
  film: { bg: '86CFC6', at: [6, 52], high: 470 },
  chains(F) {
    const [[x, y]] = F.body(TUNIC.pt(40, 124, 14)), pts: V3[] = [0, 0.5, 1].map((t) => [x + 4 * t, y + 46 * t, 0]);
    return { bask: { on: 'waist', s: { pts, firm: [22, 16], keep: 0.5, most: 0.7, weight: 360 } } };
  },
  own(F) {
    const S = SPOTS(F);
    return { haul: { on: 'hand0', at: S.fist }, oyB: { on: 'hand1', at: S.palm }, cap: { on: 'head', at: S.cap } };
  },
  body(f, F, k) {
    const v = F.view, B = TUNIC, shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, bodyD = B.outline(v, 48, HEMY), deepB = deepLathe(B, v), C = coil(v);
    // ---- legs: white cotton to below the knee, rolled; bare shins and feet
    const leg = (i: 0 | 1): Piece => {
      const L = legOutline(v, legs[i], 0.55), roll = poly(oval(L.roll[0], L.roll[1], 19, 5.6, 22, (i ? 1 : -1) * 4));
      return { name: `leg${i}`, svg: mass([poly(L.shin)], SKIN, { dx: -4, dy: 0 }) + mass([poly(L.cloth)], WHITE, { dx: -7, dy: 0, cast: [shift(bodyD, 0, 7)] }) + mass([roll], WHITE, { dx: -2, dy: -2.4 }), on: (p: V3) => F.leg(i, p[0], p[1]), cell: 8 };
    };
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      const sole = new Egg(Pp(0, 209, 12), [14.5, 6.5, 24], -2, yd), toes = [-7.5, -2.5, 2.5, 7].map((x, j) => new Egg(Pp(x, 208.5, 31 - Math.abs(x) * 0.4), [3.6 - j * 0.2, 3.4, 4], 0, yd));
      return mass([sole.outline(v), ...toes.map((e) => e.outline(v))], SKIN, { dx: -3, dy: -3 });
    };
    // ---- the tunic: navy, a rope-tan line round the neck and the hem, a slit at the neck, stitched
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const slit = B.patch(soften([[-3.5, 54], [-2.8, 72], [0, 80], [2.8, 72], [3.5, 54]], 5), v);
    const folds = [[-30, 132, 160, -5], [8, 136, 162, 3], [40, 132, 160, 6], [-120, 104, 150, 4]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const belt = B.outline(v, (t) => 117 + 2 * Math.cos(((t + v.deg) * Math.PI) / 180), (t) => 124 + 2 * Math.cos(((t + v.deg) * Math.PI) / 180));
    const tunic = mass([bodyD], NAVY, { dx: -14, dy: -5, cast: [shade, ...folds, shift(belt, 0, 6)], over: fill(slit, '#0B1430') + line(B.line(neck(52), v), ROPE.c, 3.4) + line(B.ring(() => 160.5, v), ROPE.c, 3.4) + mass([belt], ROPE, { dx: -2, dy: -2, over: line(B.ring(() => 120.5, v), STRAND, 1.8) }) });
    // ---- the basket at his left hip
    const [[ax, ay]] = F.body(B.pt(40, 124, 14)), bask = basket([ax, ay], [ax + 4, ay + 46]);
    const W: [number, number, number] = [15.5, 13.5, 12], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NAVY, trim: ROPE.c, w: [12.6, 14.6], long: 9 });
    const S = SPOTS(F);
    return [
      ...k.floor({ rx: 70 }),
      ...k.hand(1, {}), k.arm(1, W, NAVY), cuff(1),
      { name: 'coilB', svg: C.back, on: (p) => F.trunk(p[1]), deep: deepB, cell: 12 },
      leg(F.far), k.foot(F.far, foot(F.far)), leg(F.near), k.foot(F.near, foot(F.near)),
      { name: 'neck', svg: fill(new Lathe([[40, 19, 19], [60, 21, 20]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'tunic', svg: tunic, on: F.robe(0.2), deep: deepB, cell: 8, morph: [k.breath(0.03), { by: 'draw', d: (_p, x, y) => { const q = soft((y - 56) / 30) * (1 - soft((y - 112) / 20)); return [(x - 4) * 0.12 * q, -3 * q, 0]; } }] },
      k.hang('bask', bask, { cell: 8 }),
      { name: 'coil', svg: C.front, on: (p) => F.trunk(p[1]), deep: deepB, cell: 10, morph: [{ by: 'draw', d: (_p, x, y) => { const q = soft((y - 56) / 30) * (1 - soft((y - 112) / 20)); return [(x - 4) * 0.12 * q, -3 * q, 0]; } }] },
      { name: 'oyster', svg: oyster([S.palm[0], S.palm[1] - 10], false), on: 'oyB', cell: 40, placed: true, when: { by: 'oyAt', is: 1 } },
      { name: 'oysterO', svg: oyster([S.palm[0], S.palm[1] - 10], true), on: 'oyB', cell: 40, placed: true, when: { by: 'oyAt', is: 2 } },
      { name: 'glint', svg: glint([S.palm[0] + 1, S.palm[1] - 13.5]), on: 'oyB', cell: 40, placed: true, fade: 'glint' },
      HEAD,
      ...k.hand(0, { part: 'back' }),
      { name: 'haul', svg: HAUL(S.fist), on: 'haul', cell: 60, placed: true, box: [S.fist[0] - 12, S.fist[1] - 1310, 24, 1350], when: { by: 'haulOn', is: 1 } },
      ...k.hand(0, { part: 'front' }), k.arm(0, W, NAVY), cuff(0),
    ];
  },
  head(f, v) {
    const K = cap(v), under = fill(shift(K.out, 2, 7), '#1E2A44', ' fill-opacity=".3"');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, under), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'cap', svg: K.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
    ];
  },
  play: {
    open: OPEN, loop: LOOP, base: { haul: 0, puff: 0, clip: 0, oy: 0, open: 0, glintK: 0, draw: 0 }, beats, lag: { haul: 0, clip: 0, oy: 0, open: 0, puff: 0.02 },
    faces: {
      held: { xp: 'think', gaze: [0, -0.6], act: { mouth: 'blow', lids: { l: [0.85, 0.85], r: [0.85, 0.85], shut: true } } }, heldOpen: { xp: 'wow', gaze: [0.6, 0], act: { mouth: 'blow' } }, heldL: { xp: 'wow', gaze: [-0.8, 0.1], act: { mouth: 'blow' } },
      gasp: { xp: 'excited', gaze: [0, -0.8], act: { mouth: 'gasp', lids: { l: [0.2, 0.2], r: [0.2, 0.2] } } }, warm: { xp: 'happy', gaze: [0.15, 0] }, part: { xp: 'happy', act: { mouth: 'part' } }, oh: { xp: 'wow', act: { mouth: 'oh' } },
      sly: { xp: 'aside', gaze: [0.6, 0.1], act: { mouth: 'side', lids: { l: [0.3, 0.1], r: [0.3, 0.1] } } }, squint: { xp: 'think', gaze: [0.9, 0.6], act: { mouth: 'flat', lids: { l: [0.55, 0.3], r: [0.55, 0.3] } } },
      wow: { xp: 'excited', gaze: [0.7, -0.6], act: { mouth: 'cheer' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
      draw: { xp: 'wow', gaze: [0, -0.5], act: { mouth: 'oh' } }, hold: { xp: 'wow', gaze: [0, 0], act: { mouth: 'blow' } }, holdR: { xp: 'wow', gaze: [0.9, 0], act: { mouth: 'blow' } }, holdL: { xp: 'wow', gaze: [-0.9, 0], act: { mouth: 'blow' } },
      strain: { xp: 'think', gaze: [0, -0.3], act: { mouth: 'blow', lids: { l: [0.6, 0.6], r: [0.6, 0.6], arch: -0.3 } } }, out: { xp: 'excited', gaze: [0, 0.6], act: { mouth: 'gasp', lids: { l: [0.5, 0.5], r: [0.5, 0.5] } } },
      sorry: { xp: 'aside', gaze: [0.5, 0.1], act: { mouth: 'grit', lids: { l: [0.15, 0.25], r: [0.15, 0.25], arch: 0.12 } } },
    },
    mood: [[0, 'held'], [T.land + 0.05, 'held/half'], [T.peek - 0.06, 'heldOpen'], [T.peek + 0.16, 'heldL'], [T.gasp - 0.03, 'oh'], [T.gasp + 0.02, 'gasp'], [T.home + 0.1, 'laugh'], [T.home + 0.45, 'warm/half'], [T.home + 0.5, 'warm'],
      [O, 'warm'], [O + 0.5, 'warm/half'], [O + 0.54, 'warm'], [T.show, 'part'], [T.show + 0.06, 'sly'], [T.squint, 'squint'], [T.pop - 0.04, 'oh'], [T.pop + 0.02, 'wow'], [T.pop + 0.5, 'laugh'], [T.pop + 0.8, 'wow'], [T.away, 'sly'],
      [T.draw - 0.04, 'part'], [T.draw, 'draw'], [T.hold, 'hold'], [T.dart, 'holdR'], [T.dart + 0.35, 'holdL'], [T.dart + 0.62, 'hold'], [T.shake, 'strain'], [T.burst - 0.03, 'oh'], [T.burst + 0.02, 'out'],
      [T.grin, 'part'], [T.grin + 0.05, 'sorry'], [T.grin + 0.4, 'sorry/shut'], [T.grin + 0.47, 'sorry'], [T.back + 0.1, 'warm/half'], [T.back + 0.16, 'warm']],
    hands: [[[0, 'fist'], [T.gasp, 'open'], [T.home + 0.1, 'hip'], [T.clip, 'pinch'], [T.clip + 0.3, 'half'], [T.draw, 'fist'], [T.burst, 'on'], [T.grin, 'open'], [T.back, 'hip']],
      [[0, 'loose'], [T.gasp, 'open'], [T.home + 0.1, 'on'], [T.show - 0.05, 'half'], [T.show + 0.12, 'flat'], [T.pop, 'pinch'], [T.away, 'half'], [T.away + 0.22, 'on'], [T.draw, 'fist'], [T.burst, 'on'], [T.grin, 'open'], [T.back, 'on']]],
    play({ t, C, beats }) {
      // (hauled in pulls: the rope comes in hand over hand above, so he rises in surges)
      if (t < T.land) { const u = t / T.land; C.up += Math.sin(u * Math.PI * 5) * 16 * (1 - u); C.heel0 += Math.sin(t * 9) * 10; C.heel1 += Math.sin(t * 9 + 2) * 10; }
      // (holding it: a tremble that grows, the foot taps, the knees go)
      const k = soft((t - T.hold) / 1.9) * (t < T.burst ? 1 : 0), z = (a: number, b: number) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.4;
      C.hr += z(61, 43) * 2.6 * k; C.px += z(57, 71) * 1.6 * k; C.hh += z(49, 83) * 1.2 * k; C.s0 += z(53, 67) * 1.6 * k; C.s1 += z(59, 41) * 1.6 * k;
      C.heel0 += Math.max(0, Math.sin((t - T.dart) * 18)) * 14 * (t > T.dart && t < T.shake ? 1 : 0);
      C.x0 += z(23, 31) * 4 * soft((t - T.shake) / 0.6) * (t < T.burst ? 1 : 0); C.x1 -= z(23, 31) * 4 * soft((t - T.shake) / 0.6) * (t < T.burst ? 1 : 0);
      C.tall += beats(T.burst + 0.25, 2, 0.32) * 0.03; C.py -= beats(T.burst + 0.25, 2, 0.32) * 3;
      C.glintK = Math.max(0, 1 - Math.abs(t - (T.pop + 0.14)) / 0.5) * C.open;
    },
    own(q: Now) {
      const { t, C, P, p } = q, set = (k: string, s: number, dx = 0, dy = 0) => { const M = P[k]; P[k] = mat(grown(Array.from(M).slice(0, 9), Math.max(0.001, s), Math.max(0.001, s)), [M[9] + dx, M[10] + dy, M[11]]); };
      if (Math.abs(C.up) > 1) { set('sole0', 0); set('sole1', 0); set('floor', 0); }
      // (the rope, straight up from his fist; let go, it is pulled up and away)
      const h = P.haul, zip = t > T.gasp ? (t - T.gasp) * 2600 : 0; P.haul = mat(turned(0), [h[9], h[10] - zip, h[11]]); p.haulOn = zip < 1400 && t < OPEN ? 1 : 0;
      p.clipOn = C.clip > 0.5 ? 1 : 0; p.puff = C.puff;
      // (the oyster comes out of the basket in his hand; it opens on the pearl; the pearl's glint)
      const o = P.oyB; P.oyB = mat(turned(0), [o[9], o[10], o[11]]); p.oyAt = C.oy > 0.5 ? (C.open > 0.5 ? 2 : 1) : 0; p.glint = Math.min(1, C.glintK * 1.4);
      set('oyB', 1); { const G = P.oyB; void G; }
    },
  },
};
