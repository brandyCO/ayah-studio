// The pearl diver (outfit, man). One shape in plain black: a lean man with a fat coil of rope slung across him from one
// shoulder, a round net basket swinging at his hip, a small white cap. Navy cotton, rope tan, white; nothing else but the
// pearl.
// It arrives the way a diver comes back to the boat: hauled up from under the frame on his rope, cheeks still full of the
// breath he took down there, his nose clipped. He lands, and still holds it; then it all comes out at once.
// Its joke: he finds the pearl, and to show what kind of diver he is he clips his nose and takes one more breath. He holds
// it. And holds it. Far too long. Then out it bursts, and he grins it off.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, acting, deepEgg, deepLathe, mouthAt, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { bentTo, flat, grown, joint, limb, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { lit, turned as shadeOf } from '../kit/stuff';
import { legPiece } from './footSide';
import { HANDS, type Shape } from '../kit/hand';
/** Laid round a big ball, seen from the back: fingers spread a little and bent along its curve, pressing in. */
const CUP: Shape = { ...HANDS.flat, F: [[9, 21, 0.16, 6], [-0.6, 24, 0.04, 6.2], [-9.6, 22, -0.08, 5.9], [-16.4, 16.5, -0.2, 5.1]], curl: 0.5, bend: 0.32, thin: 0.6, press: 1 };

const NAVY: Tone = { c: '#25447A', sh: '#1A1550', op: 0.55, hi: '#4A70B0', ink: '#13204A', back: '#3B5C9A' } as Tone, ROPE: Tone = { c: '#D29A55', sh: '#7A4A1E', op: 0.45, hi: '#F0C07A' };
const WHITE: Tone = { c: '#FBF6EC', sh: '#9AA7C4', op: 0.32, hi: '#FFFFFF' }, SHELL: Tone = { c: '#8C8A7E', sh: '#3E3A34', op: 0.45, hi: '#BDB9A8' };
const SKIN_I = 2, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };
const STRAND = '#9A6430', CLIP = '#3A2418', n = (x: number) => Math.round(x * 100) / 100;

/** The tunic: lean, straight, to the middle of his thigh. */
const TUNIC = new Lathe([[48, 24, 23], [60, 38, 32], [76, 48, 39], [96, 47, 39], [116, 44, 37], [136, 46, 38], [152, 49, 40], [164, 51, 41], [167, 49, 39]]);
const HEMY = 164, DEG = 24;

/** How he stands: a lean on his back leg, chest out, thumb hooked in the coil, the other hand on the basket. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 11, chest: -7, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-40, 84, 0], e: [-80, 122, 22], h: [-22, 104, 52] }, { s: [40, 84, 0], e: [74, 112, 4], h: [56, 140, 34] }],
  legs: [[[-22, 138, 2], [-32, 168, 10], [-38, 199, 10]], [[22, 138, 0], [30, 168, 6], [36, 199, -4]]], feet: [{ yaw: 80 }, { yaw: -80 }],
  head: { turn: -10, tilt: -6, y: -1, gaze: [0.15, 0] },
} };

// ---------- the pieces
/** The rope he dives on, in two shapes: the strap of his basket, one thick rope from his right shoulder across to his left
 * hip; and the diving rope itself, a fat coil of four turns hung over that shoulder, standing out round it like a hoop. */
function coil(v: View): { front: string; back: string; hoop: string } {
  const twistOf = (P: P2[], r: number) => P.filter((_, i) => i % 3 === 1).map((p, i) => { const q = P[Math.min(P.length - 1, i * 3 + 2)], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + 0.9; return `M${n(p[0] - Math.cos(a) * r)},${n(p[1] - Math.sin(a) * r)}L${n(p[0] + Math.cos(a) * r)},${n(p[1] + Math.sin(a) * r)}`; }).join('');
  const strand: P2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, th = mix(-62, 58, u), y = mix(64, 126, u) + 4 * Math.sin(u * Math.PI); strand.push(v.at(TUNIC.pt(th, y, 8 + 3 * Math.sin(u * Math.PI)))); }
  const P = soften(strand, 2), front = mass([rope(P, P.map(() => 6.4), true)], ROPE, { dx: -2, dy: -3, over: line(twistOf(P, 5.2), STRAND, 2.2) });
  const back = [0].map(() => { const Q: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; Q.push(v.at(TUNIC.pt(mix(-62, -150, u), mix(64, 100, u), 8))); } return mass([rope(soften(Q, 2), Q.map(() => 5.6), true)], ROPE, { dx: -2, dy: -2 }); }).join('');
  // (the hoop: four turns of rope, a little apart, round a middle out past his right shoulder; it leans with his lean)
  const [cx, cy] = v.at(TUNIC.pt(-90, 98, 0)), turns = [-7.5, -2.5, 2.5, 7.5].map((d, j) => { const R: P2[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI; R.push([cx - 22 + d * 0.5 + Math.cos(a) * (30 + d), cy - 4 + Math.sin(a) * (46 + d * 0.8) + j * 0.6]); } return R; });
  const hoop = turns.map((R) => mass([rope(R, R.map(() => 5.6), true)], ROPE, { dx: -2, dy: -2.4, over: line(twistOf(R, 4.4), STRAND, 1.9) })).join('')
    + (() => { const [bx, by] = [cx - 50, cy + 2]; return mass([poly(oval(bx, by, 7.5, 13, 24, 10))], { ...ROPE, c: '#B97E3E' }, { dx: -2, dy: -2, over: line(`M${n(bx - 6)},${n(by - 6)}l12,2M${n(bx - 6)},${n(by)}l12,2M${n(bx - 6)},${n(by + 6)}l12,2`, STRAND, 2) }); })();
  return { front, back, hoop };
}
/** The basket (diyin): a big open bag of rope net, heaped over its rim with oysters, hung on its strap well out from his hip.
 * Drawn round its rim's middle `a`, its bottom `b`. The oysters show through the wide mesh; the net is the only tan. */
function basket(a: P2, b: P2): string {
  const h = b[1] - a[1], w = 40, P: P2[] = soften([[a[0] - w * 0.92, a[1]], [a[0] - w * 1.08, a[1] + h * 0.4], [a[0] - w * 0.8, a[1] + h * 0.82], [b[0], b[1] + 4], [a[0] + w * 0.84, a[1] + h * 0.82], [a[0] + w * 1.1, a[1] + h * 0.4], [a[0] + w * 0.94, a[1]]], 7);
  const body = poly(P), inside = (x: number, y: number, s: number, r: number) => shell([a[0] + x, a[1] + y], s, r, '#6E6A5E');
  const heaped = [[-18, h * 0.32, 0.9, -24], [10, h * 0.3, 0.95, 18], [-4, h * 0.62, 0.9, 6], [22, h * 0.62, 0.8, 30], [-26, h * 0.62, 0.8, -36]].map(([x, y, sc, r]) => inside(x, y, sc, r)).join('');
  // (the net: a few thick cords, wide diamonds, knotted where they cross)
  const net: string[] = [], knots: string[] = [];
  for (let k = -3; k <= 3; k++) { const x = a[0] + k * 22; net.push(`M${n(x - 20)},${n(a[1] + 2)}Q${n(x)},${n(a[1] + h * 0.5)} ${n(x + 20)},${n(b[1] + 2)}`, `M${n(x + 20)},${n(a[1] + 2)}Q${n(x)},${n(a[1] + h * 0.5)} ${n(x - 20)},${n(b[1] + 2)}`); for (const f of [0.25, 0.75]) knots.push(`<circle cx="${n(x)}" cy="${n(a[1] + h * f)}" r="3.2" fill="${ROPE.sh}"/>`); }
  const top = [[-24, -4, 1.05, -30], [2, -10, 1.15, 8], [26, -3, 1.0, 34], [-10, 2, 0.95, -6], [14, 3, 0.95, 18]].map(([x, y, sc, r]) => shell([a[0] + x, a[1] + y], sc, r)).join('');
  const rim = rope(soften([[a[0] - w * 0.96, a[1]], [a[0], a[1] + 7], [a[0] + w * 0.98, a[1]]], 6), Array(13).fill(5.4), true);
  return mass([body], { c: '#2E4E56', sh: '#152A30', op: 0.6, hi: '#46707A' }, { dx: -6, dy: -4, over: `<clipPath id="bkN"><path d="${body}"/></clipPath><g clip-path="url(#bkN)">${heaped}${line(net.join(''), ROPE.c, 3.6)}${knots.join('')}</g>` }) + top + mass([rim], ROPE, { dx: -1.5, dy: -2 });
}
/** One oyster shell, shut, seen from its top: a fan of ridges from the hinge out to a pale rim. `o`: its middle; `s` its size; `r` its turn. */
function shell(o: P2, s: number, r: number, c = SHELL.c): string {
  const rot = (x: number, y: number): P2 => { const q = (r * Math.PI) / 180; return [o[0] + (x * Math.cos(q) - y * Math.sin(q)) * s, o[1] + (x * Math.sin(q) + y * Math.cos(q)) * s]; };
  const fan = soften([rot(-3, 10), rot(-13, 4), rot(-15, -5), rot(-9, -12), rot(0, -14), rot(9, -12), rot(15, -5), rot(13, 4), rot(3, 10)], 5);
  const ribs = [-11, -5.5, 0, 5.5, 11].map((x) => { const [p0, p1] = [rot(0, 9), rot(x, -11)]; return `M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}`; }).join('');
  const rimL = soften([rot(-14, -3), rot(-9, -11.5), rot(0, -13.5), rot(9, -11.5), rot(14, -3)], 4).map((p, i) => `${i ? 'L' : 'M'}${n(p[0])},${n(p[1])}`).join('');
  return mass([poly(fan)], { ...SHELL, c }, { dx: -1.5, dy: -1.5, over: line(ribs, '#4E4A40', 1.6 * s) + line(rimL, '#E8E2D0', 2.4 * s) });
}
/** The oyster in his hand, shut (rough, grey-brown) or open on its pearl. `o`: its middle. */
function oyster(o0: P2, open: boolean): string { return `<g transform="translate(${n(o0[0])} ${n(o0[1])}) scale(1.45) translate(${n(-o0[0])} ${n(-o0[1])})">${oyster1(o0, open)}</g>`; }
function oyster1(o: P2, open: boolean): string {
  if (!open) return shell([o[0], o[1] - 2], 1.15, -8);
  // (open: the top half stands up behind on its hinge, its pearly inside to us; the lower half in his palm; the pearl, big)
  const top = soften([[o[0] - 15, o[1] - 2], [o[0] - 17, o[1] - 14], [o[0] - 9, o[1] - 25], [o[0] + 3, o[1] - 28], [o[0] + 14, o[1] - 22], [o[0] + 18, o[1] - 10], [o[0] + 16, o[1] - 1]], 6);
  const inTop = soften([[o[0] - 11, o[1] - 3], [o[0] - 12, o[1] - 13], [o[0] - 6, o[1] - 21], [o[0] + 3, o[1] - 23], [o[0] + 11, o[1] - 18], [o[0] + 13, o[1] - 9], [o[0] + 12, o[1] - 2]], 6);
  const low = soften([[o[0] - 17, o[1] - 2], [o[0] - 10, o[1] + 6], [o[0] + 2, o[1] + 8], [o[0] + 13, o[1] + 5], [o[0] + 18, o[1] - 2]], 6), inLow = poly(oval(o[0] + 1, o[1] - 1.5, 14, 4.6, 24));
  const pearl = poly(oval(o[0] + 1, o[1] - 4.5, 6.2, 6.2, 24)), dip = poly(oval(o[0] + 2.2, o[1] + 0.6, 7.4, 2.6, 20));
  return mass([poly(top)], SHELL, { dx: -2, dy: -2, over: line(`M${n(o[0] - 13)},${n(o[1] - 13)}L${n(o[0] - 16)},${n(o[1] - 15)}M${n(o[0] + 15)},${n(o[1] - 13)}L${n(o[0] + 18)},${n(o[1] - 14)}`, '#4E4A40', 1.6) })
    + `<path d="${poly(inTop)}" fill="#EFE4F2"/><path d="${poly(soften([[o[0] - 8, o[1] - 10], [o[0] + 2, o[1] - 18], [o[0] + 10, o[1] - 10]], 4))}" fill="none" stroke="#CFE6EE" stroke-width="3" stroke-linecap="round"/>`
    + mass([poly(low)], SHELL, { dx: -2, dy: 2, over: line(poly(soften([[o[0] - 15, o[1] - 2], [o[0] + 1, o[1] + 3], [o[0] + 16, o[1] - 2]], 4)), '#E8E2D0', 2.2) }) + fill(inLow, '#F2E8F4') + `<path d="${dip}" fill="#8C7FA6" fill-opacity=".45"/>`
    + mass([pearl], { c: '#FBF7FF', sh: '#B8AED0', op: 0.7 }, { dx: -2.2, dy: -2.2 }) + `<circle cx="${n(o[0] - 1)}" cy="${n(o[1] - 7)}" r="1.9" fill="#FFFFFF"/>`;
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
  const l = Math.hypot(A[0] - E[0], A[1] - E[1]) || 1, A2: P2 = [A[0] + ((A[0] - E[0]) / l) * 9, A[1] + ((A[1] - E[1]) / l) * 9];
  const shin = soften([side(E, A2, 16, 1), side(A2, E, -14, -1), [A2[0] + ((A[0] - E[0]) / l) * 6, A2[1] + ((A[1] - E[1]) / l) * 6], side(A2, E, 14, -1), side(E, A2, -16, 1)], 5);
  return { cloth, shin, roll: E };
}

/** A whole trouser leg, hip to toes, drawn at the rest pose seen from the side and held by the leg's bones (the foot by its
 * own two): loose white cotton swelling a little at the knee, two folds above the rolled cuff, the bare calf, and a foot
 * with a round heel, the ball and the toes on the floor pointing at the pearl (left). */
function trouserLeg(F: Frame, i: 0 | 1): Piece {
  const v = F.view, [h, k, a] = F.pose.legs[i], H = v.at(h), K = v.at(k), A = v.at(a), ink = '#3A2418', floor = 213, dir = -1;
  const at = (p: P2, q: P2, u: number, w: number): P2 => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx * u + (dy / l) * w, p[1] + dy * u - (dx / l) * w]; };
  const E: P2 = [mix(K[0], A[0], 0.55), mix(K[1], A[1], 0.55)];
  // (the trouser: right side (+w) is the back of the leg; a little fuller at the knee, gathered into the cuff)
  const cloth = soften([at(H, K, -0.1, 25), at(H, K, 0.5, 25), at(K, E, 0, 26.5), at(K, E, 0.6, 22), at(K, E, 1, 19.5), at(K, E, 1, -19.5), at(K, E, 0.55, -21.5), at(K, E, 0, -24.5), at(H, K, 0.5, -24), at(H, K, -0.1, -24)], 6);
  const folds = [[0.5, 0.86, -7], [0.62, 0.92, 7]].map(([u0, u1, w]) => leaf(soften([at(K, E, u0, w), at(K, E, (u0 + u1) / 2, w * 0.6 + 2), at(K, E, u1, w * 0.3)], 4), 1.6));
  const back = soften([at(H, K, 0, 25), at(K, E, 0, 26.5), at(K, E, 1, 19.5), at(K, E, 1, 10), at(K, E, 0.3, 14), at(H, K, 0.4, 14)], 5);
  // (the calf out of the cuff into the ankle, then the foot: heel behind, ball and toes on the floor)
  const heel: P2 = [A[0] + 9, floor - 6], ball: P2 = [A[0] + dir * 17, floor - 1], toe: P2 = [A[0] + dir * 27, floor - 2];
  const leg = soften([at(E, A, 0, 13), at(E, A, 0.55, 12.5), [A[0] + 9, A[1] + 2], heel, [heel[0] - 2, floor - 1], ball, [toe[0], floor - 0.5], [toe[0] + dir * 2, floor - 4], [toe[0] - dir * 1, floor - 8],
    [ball[0] - dir * 4, floor - 10], [A[0] + dir * 8, A[1] + 3], at(E, A, 0.6, -10), at(E, A, 0, -12)], 5);
  const toes = [0, 1, 2].map((j) => `<path d="M${n(toe[0] - dir * (2 + j * 4.2))},${n(floor - 1)}q0,-3.4 ${n(-dir * 2.4)},-4" fill="none" stroke="${SKIN.sh}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>`).join('');
  const calfSh = soften([at(E, A, 0, 13), [A[0] + 9, A[1] + 2], heel, [A[0] + 2, A[1] - 2], at(E, A, 0.2, 4)], 4);
  const roll = poly(soften([at(K, E, 0.94, 21.5), at(K, E, 1.06, 22.5), at(K, E, 1.17, 20.5), at(K, E, 1.17, -20.5), at(K, E, 1.06, -22.5), at(K, E, 0.94, -21.5)], 4));
  const svg = `<path d="${poly(leg)}" fill="${SKIN.c}"/><path d="${poly(calfSh)}" fill="${SKIN.sh}" fill-opacity=".35"/>${toes}<path d="${poly(leg)}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="${poly(cloth)}" fill="${WHITE.c}"/><path d="${poly(back)}" fill="${WHITE.sh}" fill-opacity=".3"/>${fill(folds.join(''), WHITE.sh, ' fill-opacity=".75"')}<path d="${poly(cloth)}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="${roll}" fill="${WHITE.c}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/><path d="${poly(soften([at(K, E, 1.06, -17), at(K, E, 1.08, 0), at(K, E, 1.06, 17)], 3), false)}" fill="none" stroke="${WHITE.sh}" stroke-width="1.4" stroke-linecap="round"/>`;
  const y0 = A[1] - 8, sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
  const on = (p: V3) => { const t = sm((p[1] - y0) / 12), out: [string, number][] = []; for (const [b, w] of F.leg(i, p[0], p[1])) out.push([b, w * (1 - t)]); for (const [b, w] of F.foot(i)(p)) out.push([b, w * t]); return out; };
  return { name: `tleg${i}`, svg, on, cell: 6, ...(i === 0 ? { when: { by: 'soreK', is: 0 } } : {}) } as Piece;
}

/** The sore foot, pulled up and held (the ouch hop): from his hip, under the tunic, the trouser runs forward to the knee,
 * the calf hangs from the cuff and the foot points ahead, its toes flushed. Drawn round the hip (0, 0). */
const SORE: Piece = (() => {
  const ink = '#3A2418', P = (d: P2[], c: string, k = 4) => `<path d="${poly(soften(d, k))}" fill="${c}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const thigh: P2[] = [[-38, -4], [-50, -6], [-58, 2], [-58, 14], [-34, 16], [-30, 6]];
  const shin: P2[] = [[-52, 8], [-54, 30], [-50, 44], [-42, 48], [-34, 44], [-32, 26], [-36, 12]];
  const foot: P2[] = [[-50, 40], [-60, 44], [-76, 46], [-82, 50], [-78, 55], [-52, 56], [-36, 54], [-32, 46], [-38, 40]];
  const roll: P2[] = [[-56, 12], [-34, 12], [-32, 20], [-58, 20]];
  const toes = [0, 1, 2].map((j) => `<path d="M${n(-78 + j * 4.4)},${n(54.5)}q0,-3.4 1.6,-5" fill="none" stroke="${SKIN.sh}" stroke-opacity=".6" stroke-width="1.2" stroke-linecap="round"/>`).join('');
  const svg = P(shin, SKIN.c) + P(foot, SKIN.c) + `<path d="${poly(soften([[-80, 47], [-70, 45], [-64, 50], [-70, 55], [-80, 55]], 3))}" fill="#E8736A" fill-opacity=".55"/>` + toes
    + P(thigh, WHITE.c) + `<path d="${poly(soften([[-32, 12], [-50, 14], [-44, 6]], 3))}" fill="${WHITE.sh}" fill-opacity=".35"/>`
    + P(roll, WHITE.c, 2) + `<path d="M-52,16 L-36,16" stroke="${WHITE.sh}" stroke-width="1.4"/>`;
  return { name: 'sore', svg, on: 'soreB', cell: 6, placed: true, box: [-90, -20, 100, 80], when: { by: 'soreK', is: 1 } } as Piece;
})();

/** The lower legs for the hugging still, drawn where they stand (picture pixels of the 960 still, mapped to units): white
 * trousers rolled under the knee, bare calves; the back foot pushes off (ball and toes flat, heel up), the front one flat. */
const LOWLEGS = (() => {
  const ink = '#3A2418', sk = SKIN.c, sh = SKIN.sh, wt = WHITE.c, ws = WHITE.sh;
  const P = (d: string, c: string, w = 4.2) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const shade = (d: string, c: string, o = 0.45) => `<path d="${d}" fill="${c}" fill-opacity="${o}"/>`;
  const back = P('M770,690 C790,720 836,756 850,780 L806,800 C790,770 748,740 716,712 Z', wt) + shade('M836,762 C842,770 848,776 850,780 L806,800 C803,794 799,788 795,782 Z', ws)
    + P('M810,792 C818,804 828,814 836,820 L858,808 C850,800 844,790 842,780 Z', sk) + shade('M844,786 C848,796 852,803 858,808 L846,815 C842,806 840,796 840,788 Z', sh)
    + P('M836,812 C848,800 864,800 866,812 C866,820 850,826 838,834 L798,836 C790,836 788,826 798,824 C812,822 826,818 836,812 Z', sk)
    + `<path d="M806,834 C806,830 808,826 812,825 M816,834 C816,830 818,826 822,824" fill="none" stroke="${sh}" stroke-width="2.4" stroke-linecap="round"/>`
    + P('M800,790 C812,776 836,768 852,774 C858,784 850,796 836,800 C822,804 806,802 800,790 Z', wt) + `<path d="M806,792 C820,784 836,780 850,782" fill="none" stroke="${ws}" stroke-width="2.6" stroke-linecap="round"/>`;
  const front = P('M566,712 L626,712 C612,744 596,776 590,798 L536,800 C542,772 554,740 566,712 Z', wt) + shade('M600,712 L626,712 C612,744 596,776 590,798 L570,799 C578,770 590,740 600,712 Z', ws)
    + P('M544,804 L584,804 C584,812 580,818 576,822 L548,822 C546,816 544,810 544,804 Z', sk)
    + P('M576,818 C584,826 584,836 574,838 L486,838 C474,838 470,826 482,824 C506,822 530,820 548,816 Z', sk) + shade('M574,836 L490,836 C510,832 540,830 574,830 Z', sh, 0.5)
    + `<path d="M494,836 C494,831 497,827 501,826 M505,836 C505,831 508,827 512,826" fill="none" stroke="${sh}" stroke-width="2.4" stroke-linecap="round"/>`
    + P('M530,800 C540,788 576,786 596,792 C602,802 594,812 578,814 C556,816 534,812 530,800 Z', wt) + `<path d="M538,802 C556,796 578,796 594,798" fill="none" stroke="${ws}" stroke-width="2.6" stroke-linecap="round"/>`;
  return `<g transform="translate(-80 126) scale(${n(1 / 2.98)}) translate(-315 -585)">${back}${front}</g>`;
})();

// ---------- the scene
const OPEN = 2.45, LOOP = 8.2, O = OPEN;
/** Its moments. */
const T = { land: 1.05, peek: 1.3, gasp: 1.62, home: 2.0, show: O + 0.75, squint: O + 1.4, pop: O + 1.95, away: O + 2.95, clip: O + 3.3, draw: O + 3.75, hold: O + 4.15, dart: O + 4.9, shake: O + 5.6, burst: O + 6.3, grin: O + 6.95, back: O + 7.45 };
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
/** The breath: in through the mouth, fingers to his nose, the other fist up as if to dive; chest up, up on his toes. */
const DRAW: Pose = { pin0: 1, a0: 150, b0: 285, f0: 40, a1: -30, b1: -80, f1: 46, s0: -14, s1: -14, hp: 8, hr: 0, hy: 0, hh: -6, tall: 1.1, py: -6, press: -0.03, bend: -6, bend2: -7, heel0: 12, heel1: 12, puff: 1, red: 0, roll: 0, px: 0 };
/** 1. Proud: holding it like nothing. Chin up, the fist high, a smug look to us. */
const PROUD: Pose = { a1: -46, b1: -96, s1: -16, hp: 14, hr: -8, hy: 10, hh: -8, tall: 1.12, py: -9, bend: -8, bend2: -8, heel0: 6, heel1: 22, puff: 1.25, red: 0, roll: -2 };
/** 2. Straining: it is getting long. He sinks into himself, the fist pulled down tight, eyes shut hard, going red. */
const STRAIN: Pose = { a1: 40, b1: -150, f1: 34, s0: -4, s1: -2, hp: 2, hr: 6, hy: 4, hh: 3, tall: 0.95, py: 8, bend: 7, bend2: 6, heel0: 0, heel1: 0, press: 0.03, puff: 1.65, red: 0.55, roll: 2 };
/** 3. Wobbling: the knees go, he sways right over, the free hand flaps for balance, his face red as a pomegranate. */
const WOBBLE: Pose = { a1: -6, b1: -40, f1: 46, s1: -10, hp: -2, hr: -10, hy: -6, hh: 2, tall: 0.97, py: 5, bend: 3, bend2: 2, px: -6, roll: -7, heel0: 14, heel1: 0, puff: 1.95, red: 1 };
/** All out at once: folded over, hands on his knees. */
const BURST: Pose = { chin: 1, wide: 0.35, puff: 0, red: 0.35, clip: 0, pin0: 1, pin1: 1, a0: 170, b0: 350, f0: 44, a1: 20, b1: 60, f1: 40, s0: 6, s1: 6, hp: -14, hr: -4, hy: 4, hh: 10, tall: 0.9, py: 16, press: 0.06, bend: 16, bend2: 10, heel0: 0, heel1: 0, roll: 0 };
/** Grinning it off: up again, the head on one side, a shrug. */
const GRIN: Pose = { chin: 0, wide: 0, pin0: 0, pin1: 0, red: 0, a0: 104.54361070840716, b0: 335.8645, f0: 49.8078579888075, a1: -20, b1: -112, f1: 46, s0: -10, s1: -12, hp: 4, hr: 12, hy: 14, hh: 2, tall: 1.01, py: 2, press: 0, bend: -2, bend2: -3, roll: 3 };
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
  { at: T.away, in: 0.32, feel: 'soft', to: { a1: 25.126945538570745, b1: 78.9237964459909, f1: 17.548898578811077, s1: 0, hy: -4, hr: -4, hp: 0, hh: 0, bend: 0, bend2: 0, px: 0, py: 0, tall: 1, press: 0, heel0: 0, heel1: 0, roll: 0, open: 0, oy: 0 } },
  // ---- one more breath, to show what a diver is
  { at: T.clip, in: 0.22, feel: 'soft', to: { a0: 150, b0: 285, f0: 40, hy: 8, hp: 4 } },
  { at: T.draw, in: 0.4, feel: 'soft', to: DRAW, lag: leads(0, 0.03, 0.05) },
  { at: T.hold, in: 0.3, feel: 'pop', to: PROUD, lag: leads(0.04, 0, 0.03) },
  { at: T.dart, in: 0.36, feel: 'soft', to: STRAIN, lag: leads(0, 0.02, 0.04) },
  { at: T.shake, in: 0.3, feel: 'soft', to: WOBBLE },
  { at: T.shake + 0.32, in: 0.26, feel: 'soft', to: { px: 6, roll: 6, hr: 9, heel0: 0, heel1: 14, b1: -70 } },
  { at: T.shake + 0.6, in: 0.24, feel: 'soft', to: { px: -5, roll: -6, hr: -9, heel0: 14, heel1: 0, b1: -36 } },
  { at: T.burst - 0.1, in: 0.08, feel: 'soft', to: { tall: 1.09, py: -5, pin0: 0, puff: 2.1 } },
  { at: T.burst, in: 0.2, feel: 'snap', to: BURST, lag: leads(0, 0, 0.04) },
  { at: T.grin, in: 0.34, feel: 'pop', to: GRIN, lag: leads(0.05, 0, 0.03) },
  { at: T.back, in: 0.36, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
];

// ---------- "can't let go": he shoves the pearl away, it rolls back by itself onto his toes, he grabs it again
const HO = 1.9, HL = 9.7, at = (u: number) => HO + u;
/** The hug (the still). Every hug moment returns to exactly this, so the drawn shoulder, folds and fingertips fit. */
const HUG: Pose = { a0: 172, b0: 140, f0: 40, w0: 10, a1: 214, b1: 176, f1: 40, s0: 4, s1: 6, hp: -6, hr: -14, hy: -26, hh: 10, tall: 0.9, py: 18, bend: -10, bend2: -8, heel0: 0, heel1: 50, y0: 0, y1: 0, x0: 28, x1: 92, roll: 12, px: 20, hug: 1, qx: 0, qy: 0, qa: 0 };
/** Flying in, stretched out flat: arms first, legs trailing. `dx` how far right of the hug. */
const LEAP = (dx: number, dy: number): Pose => ({ a0: 186, b0: 192, f0: 46, w0: 0, a1: 196, b1: 200, f1: 46, s0: -8, s1: -8, hp: 8, hr: -4, hy: -20, hh: -4, tall: 1.07, py: 18 + dy, bend: -14, bend2: -10, heel0: 30, heel1: 40, x0: 28 + dx + 24, x1: 92 + dx + 40, y0: dy - 6, y1: dy + 10, roll: 34, px: 20 + dx, hug: 0 });
/** Ready to spring: sunk low, arms swung back, eyes on the pearl. */
const CROUCH = (dx: number): Pose => ({ a0: 348, b0: 378, f0: 36, w0: 0, a1: 30, b1: 48, f1: 28, s0: 6, s1: 6, hp: -8, hr: 6, hy: -24, hh: 8, tall: 0.84, py: 30, bend: 8, bend2: 6, heel0: 10, heel1: 30, x0: 28 + dx, x1: 92 + dx, y0: 0, y1: 0, roll: 16, px: 20 + dx, hug: 0, kf: 0, sore: 0, cheek: 0 });
const ANT: Pose = { a0: 150, b0: 205, f0: 30, w0: 0, a1: 196, b1: 222, f1: 30, s0: -4, s1: -4, hp: 4, hr: 4, hy: -20, hh: 0, tall: 0.97, py: 10, bend: 4, bend2: 2, heel0: 0, heel1: 20, x0: 28, x1: 104, roll: 0, px: 34, hug: 0 };
const PUSH: Pose = { a0: 182, b0: 182, f0: 46, w0: -6, a1: 190, b1: 186, f1: 46, s0: -10, s1: -10, hp: 10, hr: -6, hy: -22, hh: -6, tall: 1.0, py: 14, bend: -12, bend2: -10, heel0: 0, heel1: 64, x0: 12, x1: 104, roll: 22, px: 8 };
const STAND: Pose = { a0: 163, b0: 43, f0: 40, w0: 0, a1: 52, b1: 40, f1: 40, s0: 0, s1: 0, hp: 6, hr: -8, hy: -28, hh: -4, tall: 1.02, py: 4, bend: -4, bend2: -2, heel0: 0, heel1: 10, x0: 30, x1: 74, roll: 2, px: 24 };
const REGRET: Pose = { a0: 162, b0: 196, f0: 40, a1: 40, b1: -10, f1: 38, s0: 6, s1: 2, hp: -2, hr: -10, hy: -32, hh: 8, tall: 0.97, py: 8, bend: 2, bend2: 2, heel0: 0, heel1: 30, x0: 8, x1: 76, roll: 10, px: 14 };
const OPEN_ARMS: Pose = { a0: 206, b0: 222, f0: 40, a1: -36, b1: -56, s0: -10, s1: -10, hp: 8, hr: -4, hy: -26, hh: -8, tall: 1.0, py: 12, bend: -12, bend2: -8, heel0: 8, heel1: 0, x0: -18, x1: 116, roll: -14, px: 74 };
/** Ouch: shot straight up, the crushed foot pulled up high, both hands round it. `dx`, `dy` his place. */
const OUCH = (dx: number, dy: number): Pose => ({ a0: 112, b0: 134, f0: 46, w0: 10, a1: 126, b1: 118, f1: 46, s0: -6, s1: -6, hp: 12, hr: 12, hy: -10, hh: -8, tall: 1.08, py: 4 + dy, bend: 10, bend2: 2, heel0: 40, heel1: 30, x0: dx - 10, x1: 40 + dx, y0: dy - 70, y1: dy, roll: -8, kf: 0, sore: 1, px: 24 + dx, hug: 0 });
/** The tunic's hem and the rope's end come late: after each big move they swing on for about half a second
 *  (`hem` = how far the hem is pushed to the right, his back; below 0 to the left). Pure in time. */
const HEM_EVENTS: [number, number][] = [[1.05, -1], [at(1.05), 0.6], [at(4.6), 0.9], [at(4.92), -0.4], [at(5.2), -0.4], [at(5.48), -0.4], [at(5.62), -0.5], [at(6.14), 1], [at(6.42), -1.1], [at(8.3), 0.4]];
function hemAt(t: number): number {
  let v = 0;
  for (const [te, A] of HEM_EVENTS) { const d = t - te; if (d > 0 && d < 1.6) v += A * Math.exp(-d / 0.22) * Math.sin((2 * Math.PI * d) / 0.5 + 0.35) / Math.sin(0.35 + 0.6); }
  return Math.max(-1.4, Math.min(1.4, v));
}
const HEM_LAG = { by: 'hem', d: (_p: V3, _x: number, y: number): V3 => { const q = soft((y - 120) / 40); return [16 * q, -4 * q * q, 0]; } };
/** Where the pearl stops on his front toes. */
const QTOE = -34;
/** One leg, seen from the side: the sore foot pulled up behind him, the near hand round its ankle, the far arm rowing
 *  (`row` 0 forward and up, 1 back). `dx`, `dy` his place (dy below 0: in the air). */
const HOP = (dx: number, dy: number, row: 0 | 1): Pose => ({ a1: 30, b1: 10, f1: 38, w1: 0, a0: row ? 110 : 210, b0: row ? 170 : 240, f0: 40, s0: -2, s1: -4, hp: 6, hr: 10, hy: -12, hh: -6, tall: 1.02,
  py: 6 + dy, bend: 8, bend2: 4, heel0: 20, heel1: 30, x0: 38 + dx, y0: dy, x1: 126 + dx, y1: dy - 50, roll: 14, px: 30 + dx, hug: 0, sore: 0 });
const LOOKL: Pose = { hy: -44, hr: -18, hp: -8, hh: 14, py: 32, tall: 0.82, roll: 18 }, LOOKR: Pose = { hy: 0, hr: -10, hp: -4, hh: 4, py: 10, tall: 0.95, roll: 6, heel0: 22 };
const SQUEEZE: Pose = { py: 0, tall: 1.0, roll: 14, heel0: 40, heel1: 70, s0: 10, s1: 12, hy: -22, hr: -20, hp: -8, hh: 14, b0: 136, b1: 172 };
const hugBeats: Move[] = [
  // ---- the opening: the pearl rolls in from the left and slows to a stop; he flies in from the right and lands on it
  { at: 0, in: 0.001, feel: 'soft', to: { ...LEAP(300, -90), qx: -200, qy: 0, qa: 0 } },
  { at: 0.002, in: 1.05, feel: 'soft', to: { qx: 0 } },
  { at: 0.5, in: 0.28, feel: 'soft', to: LEAP(130, -64) },
  { at: 0.78, in: 0.27, feel: 'snap', to: LEAP(30, -12) },
  { at: 1.05, in: 0.1, feel: 'snap', to: { ...HUG, py: 30, tall: 0.84, hh: 16, qx: -7, qa: -3 } },
  { at: 1.15, in: 0.3, feel: 'pop', to: { ...HUG, qx: 3, qa: 1 }, lag: leads(0.02, 0, 0.05) },
  { at: 1.45, in: 0.3, feel: 'soft', to: { qx: 0, qa: 0 } },
  // ---- the hug, then the shove
  { at: at(0.8), in: 0.25, feel: 'soft', to: ANT, lag: leads(0.03, 0, 0.04) },
  { at: at(0.84), in: 0.08, feel: 'soft', to: { y1: -12 } }, { at: at(0.93), in: 0.08, feel: 'snap', to: { y1: 0 } },
  { at: at(1.05), in: 0.16, feel: 'snap', to: PUSH, lag: leads(0, 0.02, 0.04) },
  { at: at(1.06), in: 0.07, feel: 'soft', to: { y0: -12 } }, { at: at(1.13), in: 0.07, feel: 'snap', to: { y0: 0 } },
  { at: at(1.08), in: 1.4, feel: 'soft', to: { qx: -128 } },
  { at: at(1.6), in: 0.45, feel: 'pop', to: STAND, lag: leads(0.04, 0, 0.05) },
  { at: at(1.66), in: 0.1, feel: 'soft', to: { y1: -14 } }, { at: at(1.78), in: 0.1, feel: 'snap', to: { y1: 0 } },
  // (it stops far off: he leans after it and already wishes he had not)
  { at: at(1.95), in: 0.32, feel: 'soft', to: { a0: 162, b0: 196, f0: 40 } },
  { at: at(2.5), in: 0.36, feel: 'soft', to: REGRET, lag: leads(0.05, 0, 0.04) },
  { at: at(2.54), in: 0.1, feel: 'soft', to: { y0: -14 } }, { at: at(2.66), in: 0.12, feel: 'snap', to: { y0: 0 } },
  // (and by itself, slowly and innocently, it rolls back; he opens his arms for it, his front foot out in its way)
  { at: at(3.1), in: 1.0, feel: 'soft', to: { qx: QTOE } },
  { at: at(3.35), in: 0.4, feel: 'pop', to: OPEN_ARMS, lag: leads(0.04, 0, 0.04) },
  { at: at(3.4), in: 0.1, feel: 'soft', to: { y1: -12 } }, { at: at(3.52), in: 0.1, feel: 'snap', to: { y1: 0 } },
  // (it climbs onto his toes and stops there; he has not felt it yet: 0.3 s)
  { at: at(4.02), in: 0.1, feel: 'snap', to: { qy: -7 } },
  // (then he feels it: eyes wide, not a sound, a small jolt)
  { at: at(4.42), in: 0.06, feel: 'snap', to: { tall: 1.01, hh: -4, py: 0, s0: -12, s1: -12 } },
  // (the yell: shot up, arms flung up, the foot yanked out from under it; it rolls away)
  { at: at(4.6), in: 0.12, feel: 'snap', to: { ...HOP(-6, -48, 1), a0: 198, b0: 210, a1: -14, b1: -26, tall: 1.12, cheek: 1 }, lag: leads(0, 0.02, 0.03) },
  { at: at(4.6), in: 0.06, feel: 'snap', to: { qy: 0 } },
  { at: at(4.62), in: 0.5, feel: 'soft', to: { qx: QTOE - 120 } },
  // (one leg, the sore foot held up behind, the other arm rowing; three hops away)
  { at: at(4.76), in: 0.14, feel: 'soft', to: HOP(6, -30, 0) },
  { at: at(4.92), in: 0.1, feel: 'snap', to: { ...HOP(14, 0, 1), tall: 0.94, py: 12 } },
  { at: at(5.04), in: 0.14, feel: 'soft', to: HOP(24, -32, 0) },
  { at: at(5.2), in: 0.1, feel: 'snap', to: { ...HOP(32, 0, 1), tall: 0.94, py: 12 } },
  { at: at(5.32), in: 0.14, feel: 'soft', to: HOP(38, -26, 0) },
  { at: at(5.48), in: 0.1, feel: 'snap', to: { ...HOP(32, 0, 0), tall: 0.95, py: 10 } },
  { at: at(5.62), in: 0.3, feel: 'pop', to: { ...CROUCH(40), tall: 0.96, py: 10, bend: 0 } },
  // (and it rolls back again by itself, slowly, as if nothing happened; he sinks low and waits for it)
  { at: at(5.5), in: 0.62, feel: 'soft', to: { qx: 0 } },
  // ---- the lunge: low, then off the floor, then stretched out flat in the air at it, head first; it rocks under him
  { at: at(5.84), in: 0.24, feel: 'soft', to: CROUCH(40), lag: leads(0.04, 0, 0.03) },
  { at: at(6.08), in: 0.08, feel: 'snap', to: { ...LEAP(82, -20), roll: 18, tall: 1.12, y0: 0, y1: -6, x0: 126, x1: 176 } },
  { at: at(6.16), in: 0.1, feel: 'snap', to: { ...LEAP(56, -60), roll: 66, bend: 30, bend2: 24, hp: 26, hh: -34, tall: 1.24, hr: -50, x0: 150, x1: 214, y0: -76, y1: -64, heel0: 50, heel1: 60 } },
  { at: at(6.42), in: 0.12, feel: 'snap', to: { ...HUG, py: 30, tall: 0.84, hh: 16, qx: -9, qa: -4, a0: 196, b0: 168 } },
  { at: at(6.55), in: 0.3, feel: 'pop', to: { ...HUG, qx: 4, qa: 1.5 }, lag: leads(0.02, 0, 0.05) },
  { at: at(6.85), in: 0.3, feel: 'soft', to: { qx: 0, qa: 0 } },
  // ---- anyone? left, then right, with narrowed eyes; then tighter, for a long moment
  { at: at(7.2), in: 0.18, feel: 'soft', to: LOOKL },
  { at: at(7.75), in: 0.2, feel: 'soft', to: LOOKR },
  { at: at(8.3), in: 0.24, feel: 'pop', to: SQUEEZE, lag: leads(0.03, 0, 0.03) },
  { at: at(9.25), in: 0.4, feel: 'soft', to: HUG },
];
const HMOOD: [number, string][] = [[0, 'fly'], [1.05, 'f'], [at(0.8), 'push'], [at(1.75), 'proud'], [at(2.5), 'regret'], [at(3.4), 'glad'], [at(4.42), 'shock'], [at(4.58), 'yell'], [at(4.9), 'sore'], [at(5.8), 'set'], [at(6.06), 'fly'],
  [at(6.42), 'f'], [at(7.2), 'slyL'], [at(7.75), 'slyR'], [at(8.3), 'bliss'], [at(9.25), 'f'], [at(HL), 'f']];
const HHANDS: [[number, string][], [number, string][]] = [
  [[0, 'flat'], [1.05, 'cup'], [at(0.8), 'flat'], [at(1.6), 'hip'], [at(2.5), 'open'], [at(4.6), 'open'], [at(4.76), 'cup'], [at(5.6), 'open'], [at(6.14), 'flat'], [at(6.42), 'cup']],
  [[0, 'flat'], [1.05, 'cup'], [at(0.8), 'flat'], [at(1.6), 'open'], [at(4.6), 'open'], [at(4.76), 'fist'], [at(5.6), 'open'], [at(6.14), 'flat'], [at(6.42), 'cup']],
];

/** Where his fist holds the rope, the oyster sits, the clip goes, the drips fall from. */
/** Where his hands go to (set once his frame is known): his nose, a hand's length over each knee. */
const AT: { nose: V3; knee: V3[]; leg: number[] } = { nose: [0, 0, 0], knee: [[0, 0, 0], [0, 0, 0]], leg: [0, 1] };
const SPOTS = (F: Frame) => {
  const hand = (i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * (i ? 28 : 20), w[1] + Math.sin(a) * (i ? 28 : 20), 0]; };
  return { fist: hand(0), palm: hand(1), cap: F.inHead([0, -40, 0])[0], nose: F.inHead([16, 14, 52])[0] };
};

export const pearldiverA: Costume = {
  id: 'pearldiverA', who: { body: 0, skin: SKIN_I, hair: 1, beard: 2 }, stance: STANCE, heads: [0, 32], swaps: [15],
  film: { bg: '86CFC6', at: [-34, 84], high: 590 },
  chains(F) {
    const [[x, y]] = F.body(TUNIC.pt(58, 126, 12)), pts: V3[] = [0, 0.5, 1].map((t) => [x + 22 * t, y + 84 * t, 0]);
    return { bask: { on: 'waist', s: { pts, firm: [20, 14], keep: 0.5, most: 0.6, weight: 520 } } };
  },
  own(F) {
    const S = SPOTS(F); AT.nose = F.inHead([2, 70, 56])[0]; AT.knee = [0, 1].map((i) => { const h = F.hip[i], k = F.knee[i]; return [mix(h[0], k[0], 0.7), mix(h[1], k[1], 0.7), 0] as V3; }).sort((p, q) => p[0] - q[0]); AT.knee[0][0] -= 44; AT.knee[1][0] += 10; AT.leg = F.knee[0][0] < F.knee[1][0] ? [0, 1] : [1, 0];
    return { haul: { on: 'hand0', at: S.fist }, oyB: { on: 'hand1', at: S.palm }, cap: { on: 'head', at: S.cap }, pearlB: { on: 'world', at: [-80, 126, 0] }, markB: { on: 'world', at: [-80, 126, 0] }, soreB: { on: 'world', at: [0, 0, 0] } };
  },
  body(f, F, k) {
    const v = F.view, B = TUNIC, shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, bodyD = B.outline(v, 48, HEMY), deepB = deepLathe(B, v), C = coil(v);
    // ---- legs: white cotton to below the knee, rolled; bare shins and feet
    const leg = (i: 0 | 1): Piece => {
      const L = legOutline(v, legs[i], 0.55), roll = poly(oval(L.roll[0], L.roll[1], 21, 8.5, 22, (i ? 1 : -1) * 4));
      return { name: `leg${i}`, svg: (void roll, mass([poly(L.cloth)], WHITE, { dx: -7, dy: 0, cast: [shift(bodyD, 0, 7)] })), on: (p: V3) => F.leg(i, p[0], p[1]), cell: 8 };
    };
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      const sole = new Egg(Pp(0, 209, 12), [18, 8, 28], -2, yd), toes = [-7.5, -2.5, 2.5, 7].map((x, j) => new Egg(Pp(x, 208.5, 31 - Math.abs(x) * 0.4), [3.6 - j * 0.2, 3.4, 4], 0, yd));
      return mass([sole.outline(v), ...toes.map((e) => e.outline(v))], SKIN, { dx: -3, dy: -3 });
    };
    // ---- the tunic: navy, a rope-tan line round the neck and the hem, a slit at the neck, stitched
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const slit = B.patch(soften([[-3.5, 54], [-2.8, 72], [0, 80], [2.8, 72], [3.5, 54]], 5), v);
    const folds = [[[44, 66], [14, 86], [-22, 104]], [[50, 84], [22, 104], [-14, 122]], [[46, 132], [20, 144], [-10, 150]]].map((P) => B.fold(P as P2[], v, 5));
    const belt = B.outline(v, (t) => 117 + 2 * Math.cos(((t + v.deg) * Math.PI) / 180), (t) => 124 + 2 * Math.cos(((t + v.deg) * Math.PI) / 180));
    const tunic = `<path d="${bodyD}" fill="${NAVY.ink}" transform="translate(2.6,2.4)"/><path d="${bodyD}" fill="none" stroke="${NAVY.ink}" stroke-width="2.2" stroke-linejoin="round"/>` + mass([bodyD], NAVY, { ...lit(shadeOf(TUNIC, v), 'cloth', NAVY), cast: [shade, ...folds, shift(belt, 0, 6)], over: fill(slit, '#0B1430') + line(B.line(neck(52), v), ROPE.c, 3.4) + line(B.ring(() => 160.5, v), ROPE.c, 3.4) + mass([belt], ROPE, { dx: -2, dy: -2, over: line(B.ring(() => 120.5, v), STRAND, 1.8) }) });
    // ---- the basket at his left hip
    const [[ax, ay]] = F.body(B.pt(58, 126, 12)), bask = line(`M${n(ax)},${n(ay)}L${n(ax + 14)},${n(ay + 18)}`, ROPE.c, 6) + basket([ax + 18, ay + 20], [ax + 24, ay + 84]);
    const W: [number, number, number] = [15.5, 13.5, 12], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NAVY, trim: ROPE.c, w: [12.6, 14.6], long: 9 });
    const S = SPOTS(F);
    void foot;
    return [
      ...k.floor({ rx: 70 }),
      trouserLeg(F, 1), trouserLeg(F, 0),
      // (the lower legs drawn whole, hem to toes, following the pose: both feet point at the pearl)
      { name: 'neck', svg: fill(new Lathe([[40, 19, 19], [60, 21, 20]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'tunic', svg: tunic, on: F.robe(0.2), deep: deepB, cell: 8, morph: [k.breath(0.03), { by: 'draw', d: (_p, x, y) => { const q = soft((y - 56) / 30) * (1 - soft((y - 112) / 20)); return [(x - 4) * 0.12 * q, -3 * q, 0]; } }, HEM_LAG] },
      k.arm(1, W, NAVY), cuff(1),
      { name: 'ropeEnd', svg: (() => { const [[x0, y0]] = F.body(B.pt(70, 122, 10)), P: P2[] = soften([[x0, y0], [x0 + 12, y0 + 10], [x0 + 24, y0 + 22], [x0 + 30, y0 + 36]], 4); return mass([rope(P, P.map(() => 5), true)], ROPE, { dx: -2, dy: -2, over: line(P.filter((_, i) => i % 2).map(([x, y]) => `M${n(x - 4)},${n(y - 2)}L${n(x + 3)},${n(y + 4)}`).join(''), STRAND, 1.8) }) + mass([poly(oval(x0 + 31, y0 + 39, 6, 7, 16)), poly(oval(x0 - 1, y0 - 1, 9, 7, 18))], { ...ROPE, c: '#B97E3E' }, { dx: -1, dy: -1 }); })(), on: F.robe(0.2), deep: deepB, cell: 10, placed: true, morph: [HEM_LAG] },
      { name: 'oyster', svg: oyster([S.palm[0], S.palm[1] - 10], false), on: 'oyB', cell: 40, placed: true, when: { by: 'oyAt', is: 1 } },
      { name: 'oysterO', svg: oyster([S.palm[0], S.palm[1] - 10], true), on: 'oyB', cell: 40, placed: true, when: { by: 'oyAt', is: 2 } },
      { name: 'glint', svg: glint([S.palm[0] + 1.5, S.palm[1] - 19]), on: 'oyB', cell: 40, placed: true, fade: 'glint' },
      ...k.hand(1, { shapes: { cup: CUP } }),
      { name: 'bigpearl', svg: (() => { const [cx, cy, r] = [-80, 126, 84], O = poly(oval(cx, cy, r, r, 64)), blob = (pts: P2[]) => poly(soften(pts.map(([x, y]) => [cx + x * r, cy + y * r] as P2), 8));
        const _dark = poly(soften([[cx + r * 0.2, cy - r * 0.98], [cx + r * 0.85, cy - r * 0.5], [cx + r, cy + r * 0.1], [cx + r * 0.7, cy + r * 0.72], [cx, cy + r], [cx - r * 0.55, cy + r * 0.84], [cx - r * 0.1, cy + r * 0.62], [cx + r * 0.42, cy + r * 0.2], [cx + r * 0.5, cy - r * 0.4]], 10));
        const arc = (k: number, a0: number, a1: number) => { let d = ''; for (let a = a0; a <= a1; a += 4) { const q = (a * Math.PI) / 180; d += `${d ? 'L' : 'M'}${n(cx + Math.cos(q) * r * k)},${n(cy + Math.sin(q) * r * k)}`; } return d; };
        return `<defs><radialGradient id="pdPearl" cx="${n(cx - r * 0.35)}" cy="${n(cy - r * 0.4)}" r="${n(r * 1.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFBF2"/><stop offset=".42" stop-color="#F8EEDF"/><stop offset=".7" stop-color="#E4D3DC"/><stop offset="1" stop-color="#BFA6C0"/></radialGradient>`
          + `<radialGradient id="pdFloor" cx="${n(cx + r * 0.1)}" cy="${n(cy + r * 1.05)}" r="${n(r * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient></defs>`
          + `<ellipse cx="${n(cx - 4)}" cy="${n(cy + r + 2)}" rx="${n(r * 0.66)}" ry="9" fill="#1E4A52" fill-opacity=".28"/>` + `<path d="${O}" fill="url(#pdPearl)"/>` + inside(O, `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#pdFloor)"/><path d="${arc(0.84, 205, 262)}" fill="none" stroke="#F2C0D0" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/><path d="${arc(0.84, 262, 300)}" fill="none" stroke="#C6E2D2" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/>`)
          + `<ellipse cx="${n(cx - r * 0.4)}" cy="${n(cy - r * 0.44)}" rx="${n(r * 0.15)}" ry="${n(r * 0.08)}" fill="#FFFFFF" transform="rotate(-38 ${n(cx - r * 0.4)} ${n(cy - r * 0.44)})"/><path d="${O}" fill="none" stroke="#54394A" stroke-width="2.8"/>`; })(), on: 'pearlB', cell: 60, placed: true, deep: () => 400 },
      // (a faint mark on the pearl, the only thing that turns while it rolls: the shine stays where the light is)
      { name: 'pmark', svg: (() => { const [cx, cy, r] = [-80, 126, 84], at = (a: number, k: number): P2 => [cx + Math.cos((a * Math.PI) / 180) * r * k, cy + Math.sin((a * Math.PI) / 180) * r * k];
        const [x, y] = at(30, 0.58), [x2, y2] = at(38, 0.66), [x3, y3] = at(24, 0.7);
        return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="4.5" transform="rotate(30 ${n(x)} ${n(y)})" fill="#B49AC4" fill-opacity=".38"/><circle cx="${n(x2)}" cy="${n(y2)}" r="2.6" fill="#B49AC4" fill-opacity=".34"/><circle cx="${n(x3)}" cy="${n(y3)}" r="1.8" fill="#B49AC4" fill-opacity=".3"/>`; })(), on: 'markB', cell: 20, placed: true, deep: () => 400.5, box: [-164, 42, 168, 168] },
      // (his far hand on the far side of the pearl: only four fingertips curl over its top edge, a soft shadow under them)
      { name: 'tips', svg: (() => { const [cx, cy, r] = [-80, 126, 84]; let sh = '', ink = '', fi = '';
        // (each finger comes from behind the rim, arches over it and lies down on the pearl with a round tip: a C over the edge)
        for (let j = 0; j < 4; j++) { const a = ((-97 + j * 8.6) * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), L = 8.5 - Math.abs(j - 1.5) * 1.2, w = 3.7 - Math.abs(j - 1.5) * 0.25;
          const at = (out: number, along = 0): P2 => [cx + ux * (r + out) - uy * along, cy + uy * (r + out) + ux * along];
          const p0 = at(1.5, 4.5), c1 = at(8.5, 2.5), c2 = at(5, -1.5), p1 = at(-L, -1.5), d = `M${n(p0[0])},${n(p0[1])}C${n(c1[0])},${n(c1[1])} ${n(c2[0])},${n(c2[1])} ${n(p1[0])},${n(p1[1])}`;
          sh += `<ellipse cx="${n(p1[0] - ux * 3 + 1.5)}" cy="${n(p1[1] - uy * 3 + 2)}" rx="${n(w * 0.9)}" ry="${n(w * 1.5)}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(p1[0] - ux * 3 + 1.5)} ${n(p1[1] - uy * 3 + 2)})" fill="#7A5A70" fill-opacity=".28"/>`;
          ink += `<path d="${d}" fill="none" stroke="#5A3326" stroke-width="${n(w * 2 + 2.6)}" stroke-linecap="round"/>`;
          fi += `<path d="${d}" fill="none" stroke="${SKIN.c}" stroke-width="${n(w * 2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${SKIN.sh}" stroke-opacity=".35" stroke-width="${n(w * 0.8)}" stroke-linecap="round" transform="translate(1.6,1.6)"/>`
            + (() => { const q = at(-L + 1.8, -1.5); return `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(w * 0.55)}" ry="${n(w * 0.75)}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(q[0])} ${n(q[1])})" fill="#F8D2C0" fill-opacity=".8"/>`; })(); }
        return sh + ink + fi; })(), on: 'pearlB', placed: true, cell: 20, box: [-110, 25, 80, 45], when: { by: 'hugK', is: 1 } },
      { name: 'cheek', svg: (() => { const E: P2[] = [[-54.2, 54.5], [-48.8, 63.2], [-39.4, 70.6], [-32.3, 78.0], [-28.0, 84.7], [-24.6, 92.1]]; return `<path d="${leaf(soften(E.map(([x, y]) => [x - 2.4, y + 1.4] as P2), 5), 3.4, true)}" fill="#9C7FB2" fill-opacity=".45"/><path d="${leaf(soften(E.map(([x, y]) => [x - 0.8, y + 0.5] as P2), 5), 1.7, true)}" fill="#7E5E96" fill-opacity=".55"/>`; })(), on: 'pearlB', placed: true, cell: 20, box: [-56, 60, 26, 50], when: { by: 'hugK', is: 1 } },
      { name: 'shoulder', svg: (() => { const B: P2[] = [[-7.9, 95.8], [19.0, 95.8], [32.4, 117.6], [29.1, 136.1], [10.6, 139.4], [2.2, 131.0], [-2.5, 117.6], [-5.2, 110.9]], E: P2[] = [[-5.2, 113.6], [-1.8, 122.6], [3.9, 132.7], [12.3, 138.4]], S: P2[] = [[2.2, 113.6], [6.9, 124.3], [14.3, 133.0]]; return `<defs><linearGradient id="pdSh" x1="20" y1="0" x2="34" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NAVY.c}"/><stop offset="1" stop-color="${NAVY.c}" stop-opacity="0"/></linearGradient></defs><path d="${poly(soften(B, 6))}" fill="url(#pdSh)"/><path d="${leaf(soften(S, 4), 2.2, true)}" fill="${NAVY.ink}" fill-opacity=".5"/><path d="${leaf(soften(E, 4), 2.6, true)}" fill="${NAVY.ink}"/>`; })(), on: 'world', placed: true, cell: 20, box: [-10, 100, 50, 40], when: { by: 'hugK', is: 1 } },
      { name: 'pull', svg: (() => { const F: P2[][] = [[[63.3, 113.6], [45.8, 121.6], [25.7, 128.3], [10.3, 130.4]], [[65.3, 123.7], [49.2, 131.0], [30.7, 135.7], [15.0, 136.4]], [[54.6, 131.7], [40.8, 135.7], [29.1, 138.4], [19.7, 139.1]]]; return F.map((P, i) => `<path d="${leaf(soften(P.map(([x, y]) => [x - 1, y - 2.4] as P2)), [3.6, 3.8, 2.6][i])}" fill="#6E8ED6" fill-opacity=".45"/><path d="${leaf(soften(P), [5.6, 6, 4][i])}" fill="#13204A" fill-opacity=".55"/>`).join(''); })(), on: 'world', placed: true, cell: 20, box: [-2, 104, 72, 40], when: { by: 'hugK', is: 1 } },
      ...k.hand(0, { part: 'back', press: '#9C7FB2', tone: { ...SKIN, ink: '#5A3326' } as Tone, shapes: { cup: { ...CUP, press: 0.55, thumb: [[-11, 5], [-4, 11], [3, 15.5], [9, 18]] } } }),
      { name: 'haul', svg: HAUL(S.fist), on: 'haul', cell: 60, placed: true, box: [S.fist[0] - 12, S.fist[1] - 1310, 24, 1350], when: { by: 'haulOn', is: 1 } },
      ...k.hand(0, { part: 'front', press: '#9C7FB2', tone: { ...SKIN, ink: '#5A3326' } as Tone, shapes: { cup: { ...CUP, press: 0.55, thumb: [[-11, 5], [-4, 11], [3, 15.5], [9, 18]] } } }), k.arm(0, W, NAVY), cuff(0),
      // (the sore foot held up in the ouch hop: in front of the arms, the near hand's fingers over it again)
      SORE, ...k.hand(0, { part: 'front', tone: { ...SKIN, ink: '#5A3326' } as Tone, shapes: { cup: CUP } }).map((q) => ({ ...q, name: `${q.name}S`, when: q.when ? { ...q.when, and: { by: 'soreK', is: 1 } } : { by: 'soreK', is: 1 } })),
      HEAD,
    ];
  },
  head(f, v) {
    const K = cap(v), under = fill(shift(K.out, 2, 7), '#1E2A44', ' fill-opacity=".3"'), cx = mouthAt(v.deg);
    // (his cheeks blown up with the held breath: the face below his eyes swells out past his beard, the eyes stay)
    const puff = { by: 'puff', d: (_: V3, x: number, y: number): V3 => { const dx = x - cx, side = soft((Math.abs(dx) - 6) / 14); const r = (y - 30) / 30, q = (r * r < 1 ? Math.sqrt(1 - r * r) : 0) * side; return [Math.sign(dx) * 9 * q, 3 * q, 0]; } };
    const blush = [[-30, 22, 11, 6], [30, 22, 11, 6], [0, -44, 26, 7]].map(([x, y, rx, ry]) => { const [X, Y] = v.at([x, y, 46]); return `<ellipse cx="${n(X)}" cy="${n(Y)}" rx="${rx}" ry="${ry}" fill="#E0303A" fill-opacity=".32"/>`; }).join('');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, under), deep: bareDeep(v), on: 'head', cell: 9, morph: [...acting(cx), puff] },
      { name: 'red', svg: blush, deep: (x: number, y: number) => bareDeep(v)(x, y) + 1, on: 'head', cell: 9, morph: [puff], fade: 'red' },
      { name: 'clip', svg: (() => { const [x, y] = v.at([0, 24, 60]), [ex, ey] = v.at([-46, 4, 8]); void ex; void ey; return mass([poly(soften([[x - 9, y - 5], [x + 9, y - 5], [x + 10, y + 1], [x - 10, y + 1]], 3))], { c: '#B98545', sh: '#6B4422', op: 0.5, hi: '#E0B070' }, { dx: -1, dy: -1.5 }); })(), deep: () => v.z([0, 0, 0]) + 30, on: 'head', cell: 30 },
      { name: 'cap', svg: K.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
    ];
  },
  play: {
    open: HO, loop: HL, base: { chin: 0, wide: 0, haul: 0, puff: 0, red: 0, clip: 0, oy: 0, open: 0, glintK: 0, draw: 0, pin0: 0, pin1: 0, qx: 0, qy: 0, qa: 0, hug: 1, kf: 0, sore: 0 }, beats: hugBeats,
    faces: {
      f: { xp: 'happy', gaze: [-0.4, -0.3], act: { mouth: 'grit', lids: { l: [0.95, 0.95], r: [0.1, 0.25], arch: 0.8, shut: true } } },
      fly: { xp: 'excited', gaze: [-0.6, 0.2], act: { mouth: 'cheer', lids: { l: [0.1, 0.1], r: [0.1, 0.1], arch: 1 } } },
      push: { xp: 'happy', gaze: [-0.7, 0.1], act: { mouth: 'grit', lids: { l: [0.45, 0.45], r: [0.45, 0.45], arch: 0.4 } } },
      proud: { xp: 'happy', gaze: [-0.8, 0], act: { mouth: 'smile', lids: { l: [0.3, 0.3], r: [0.3, 0.3], arch: 0.7 } } },
      regret: { xp: 'think', gaze: [-0.9, 0.1], act: { mouth: 'worry', lids: { l: [0.2, 0.2], r: [0.2, 0.2], arch: 1 } } },
      glad: { xp: 'excited', gaze: [-0.8, 0.3], act: { mouth: 'cheer', lids: { l: [0.05, 0.05], r: [0.05, 0.05], arch: 1 } } },
      ouch: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'gasp', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      shock: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0], arch: 0 } } },
      yell: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'gasp', lids: { l: [1, 0.7], r: [0.7, 1], arch: 0, shut: true }, low: [0.9, 0.9] } },
      sore: { xp: 'wow', gaze: [0, 0], act: { mouth: 'gasp', lids: { l: [0.95, 0.6], r: [0.6, 0.95], arch: -0.3 }, low: [1, 1] } },
      set: { xp: 'happy', gaze: [-0.9, 0.1], act: { mouth: 'flat', lids: { l: [0.35, 0.35], r: [0.35, 0.35], arch: 0.2 } } },
      slyL: { xp: 'aside', gaze: [-1, 0], act: { mouth: 'side', lids: { l: [0.55, 0.55], r: [0.55, 0.55], arch: 0.3 } } },
      slyR: { xp: 'aside', gaze: [1, 0], act: { mouth: 'side', lids: { l: [0.55, 0.55], r: [0.55, 0.55], arch: 0.3 } } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
    },
    mood: HMOOD,
    hands: HHANDS,
    own(q: Now) {
      const { P, p, C } = q; p.haulOn = 0; p.clipOn = 0; p.baskBack = 0; p.puff = 0; p.red = 0; p.oyAt = 0; p.glint = 0;
      p.hugK = (C.hug ?? 1) > 0.5 ? 1 : 0;
      { const t = q.t, u = t < HO + HL ? t : HO + ((t - HO) % HL); p.hem = hemAt(u); }
      // (the pearl rolls without sliding: its mark turns by how far it went; the shine and the shadow stay with the light)
      const qx = C.qx ?? 0, qy = C.qy ?? 0, T: V3 = [-80 + qx, 126 + qy, 0];
      P.pearlB = mat(turned(0), T); P.markB = mat(turned((qx / 84) * (180 / Math.PI) + (C.qa ?? 0)), T);
      // (the sore foot pulled up: the knee goes forward, the other way from how the legs were drawn)
      const kf = C.kf ?? 0, F = q.F;
      p.soreK = (C.sore ?? 0) > 0.5 ? 1 : 0;
      { const h = flat(place(P.pelvis, F.pelvis, F.hip[0])); P.soreB = mat(grown(turned(-4), 1.25, 1.25), [h[0] + 12, h[1] - 42, 0]); }
      if (kf > 0.001) {
        const d = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1]), l1 = d(F.hip[0], F.knee[0]), l2 = d(F.knee[0], F.ankle[0]), sd = bentTo(F.hip[0], F.knee[0], F.ankle[0]);
        const hip = flat(place(P.pelvis, F.pelvis, F.hip[0])), an = flat(place(P.foot0, flat(F.toe[0]), F.ankle[0])), k0 = joint(hip, an, l1, l2, sd), k1 = joint(hip, an, l1, l2, -sd);
        const k: V3 = [mix(k0[0], k1[0], kf), mix(k0[1], k1[1], kf), 0];
        P.hip0 = limb(F.hip[0], F.knee[0], hip, k); P.knee0 = limb(F.knee[0], F.ankle[0], k, an);
      }
    },
  },
};
