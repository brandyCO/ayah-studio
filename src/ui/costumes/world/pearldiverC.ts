// The pearl diver, round two, drawn again on the newest kit: a sun-browned man in a navy shirt to his thigh, white
// trousers rolled to the calf, bare feet, a white knitted cap and the wooden clip divers wear on the nose; a rope round his
// waist, knotted in front. And a pearl as big as half of him.
// Its shape in plain black: a round moon beside a lean man who leans on it, hugs it, shoves it.
// His feeling: it is his. It is too big for anyone, and it is his.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade, type Fig } from '../common';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, openArm, turned as round } from '../kit/stuff';
import { mat, type V3 } from '../../rig/skeleton';

// ---------- his colours: navy, rope tan, two whites a step apart, his skin with a line round it
const NAVY: Tone = { c: '#2A57A8', sh: '#121A5A', op: 0.5, hi: '#7EA8F0', back: '#3D4FA0', ink: '#0E1645' };
const NAVY2: Tone = { c: '#21468C', sh: '#0E144A', op: 0.5, hi: '#5E88D6', back: '#33438E', ink: '#0E1645' };
const CAP: Tone = { c: '#FFFDF7', sh: '#7A6AA8', op: 0.3, hi: '#FFFFFF', back: '#E8DDF0', ink: '#3A2E58' };
const LINEN: Tone = { c: '#F2E6CF', sh: '#9A6A7E', op: 0.36, hi: '#FFF8EA', back: '#E2C6B2', ink: '#4A2E3E' };
const ROPE: Tone = { c: '#DDA25A', sh: '#7A341E', op: 0.48, hi: '#FFD592', back: '#C47A44', ink: '#4A1E14', inkW: 1.2 };
const SKIN: Tone = { c: '#C78450', sh: '#6E2E22', op: 0.5, hi: '#E8A56E', back: '#B06C3C', ink: '#4A2014', inkW: 1.5 };
const WOOD: Tone = { c: '#7A4A26', sh: '#2E140C', op: 0.5, hi: '#B47A44', ink: '#24100A', inkW: 1.2 };
const STRAND = '#9C5A2A';

/** The shirt: lean, to the middle of his thigh, a little wider at the hem. */
/** The shirt's hem: falling in two soft waves, not cut straight. */
const hemY = (t: number) => 152.4 + 1.6 * Math.sin((t * 2 + 30) * Math.PI / 180);
const SHIRT = new Lathe([[46, 27, 25], [56, 43, 36], [70, 54, 44], [90, 53, 43], [108, 49, 41], [126, 50, 42], [138, 53.5, 44.5], [148, 55.5, 46], [151, 55, 45.6], [153.4, 52.6, 43.4], [155, 48, 39.6]]);
/** The rope round his waist. */
const BELT = new Lathe([[117, 50, 42], [119.5, 52.6, 44.4], [123, 53.4, 45.2], [126.5, 52.6, 44.4], [129, 50, 42]]);
const KNOT = 34;

const STANCE: Stance<SuitPose> = { deg: 22, pose: {
  still: true, xp: 'happy', post: { hip: -12, chest: 8, hips: 0.12, shoulders: -0.16 },
  arms: [{ s: [-44, 84, 0], e: [-92, 70, 10], h: [-140, 40, 20] }, { s: [44, 86, 0], e: [88, 54, 6], h: [104, -8, 10] }],
  legs: [[[-22, 138, 2], [-32, 168, 8], [-38, 199, 8]], [[22, 138, 0], [38, 168, 6], [50, 199, -4]]], feet: [{ yaw: 72 }, { yaw: -70 }],
  head: { turn: -12, tilt: 6, y: -1, gaze: [0.3, 0] },
} };

// ---------- the legs: each one piece from hip to foot (trouser, the cuff rolled round the calf, the bare shin), hung on the leg
/** A tube along the leg whose ends are cut square (a hem, a rolled cuff), not rounded: `open` the first end too. */
function cut(pts: P3[], w: number[], v: View, open = false): string {
  const P: P2[] = [], W: number[] = [], n = 9, k = pts.length, cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < k - 1; i++) for (let j = 0; j < n + (i === k - 2 ? 1 : 0); j++) { const q = [i - 1, i, i + 1, i + 2].map((x) => Math.max(0, Math.min(k - 1, x))), t = j / n; P.push(v.at([0, 1, 2].map((a) => cr(pts[q[0]][a], pts[q[1]][a], pts[q[2]][a], pts[q[3]][a], t)) as P3)); W.push(cr(w[q[0]], w[q[1]], w[q[2]], w[q[3]], t)); }
  return rope(P, W, open, 0);
}
/** A rolled cuff seen round the calf: a band across the leg between two points, its corners softened. */
function band(A: P2, B: P2, wa: number, wb: number): string {
  // (a ring round the calf seen a little from above: both its edges bow down towards the foot, its two ends turn away behind the leg)
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n: P2 = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], c = 4.4;
  const at = (p: P2, s: number, w: number, o: number): P2 => [p[0] + n[0] * w * s + u[0] * (o + c * (1 - s * s)), p[1] + n[1] * w * s + u[1] * (o + c * (1 - s * s))];
  const S = Array.from({ length: 13 }, (_, j) => -1 + j / 6);
  return poly([...S.map((q) => at(A, q, wa, 0)), at(B, 1, wb, -1.4), ...S.slice().reverse().map((q) => at(B, q, wb, 0)), at(A, -1, wa, 1.4)]);
}
const to3 = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
function trousers(k: Kit) {
  const v = k.F.view, H = k.F.pose, near = k.F.near;
  const leg = (i: 0 | 1): Piece => {
    const [hip, knee, a] = H.legs[i], d = i ? 1 : -1, top: P3 = [hip[0] - d * 4, hip[1] - 22, hip[2]];
    const cloth = { pts: [top, hip, to3(hip, knee, 0.55), knee, to3(knee, a, 0.26), to3(knee, a, 0.46)], w: [29, 31, 30, 27, 22, 19] };
    const sl = Math.hypot(a[0] - knee[0], a[1] - knee[1], a[2] - knee[2]) || 1, hemAt = (d: number) => to3(knee, a, 0.44 + d / sl), roll = { pts: [hemAt(-4), hemAt(1), hemAt(6.5)], w: [20.4, 21, 20.2] };
    const calf = { pts: [to3(knee, a, 0.45), to3(knee, a, 0.82), to3(knee, a, 0.94), to3(a, a, 0)], w: [12.4, 11.6, 10.2, 9.8] };
    const crease = [[[hip, -d * 10, 0.2], [hip, -d * 4, 0.62], [knee, 6, 0]], [[knee, -2, 0.12], [knee, 4, 0.3], [knee, 8, 0.4]]].map((q) => soften((q as [P3, number, number][]).map(([o, x, t]) => { const e = o === hip ? to3(hip, knee, t) : to3(knee, a, t); return v.at([e[0] + x, e[1], e[2] + 24]); }), 4));
    const C = cut(cloth.pts, cloth.w, v), R = band(v.at(roll.pts[0]), v.at(roll.pts[2]), roll.w[0], roll.w[2]), under = band(v.at(hemAt(4)), v.at(hemAt(10)), 13, 11), S = tube(calf.pts, calf.w, v, 9);
    const ring = '';
    return {
      name: `leg${i}`, on: (p) => k.F.leg(i, p[0], p[1]), cell: 5, deep: deepEgg([a[0], 168, 4], [28, 60, 30], v),
      svg: mass([S], SKIN, { dx: -3, dy: 0, hi: 1.6, over: fill(under, SKIN.sh!, ' fill-opacity=".35"') })
        + mass([C], LINEN, { ...lit(round(cloth, v, 0.36), 'cloth', LINEN, { k: 0.75 }), cast: [shift(SHIRT.outline(v, 134, 152), 0, 8), shift(R, 0, 5)], marks: crease.map((q) => line(poly(q, false), LINEN.sh!, 2.4, ' stroke-opacity=".32"')).join('') })
        + mass([R], { ...LINEN, c: '#FFF6E6' }, { ...lit(round(roll, v, 0.36), 'cloth', LINEN, { k: 0.3 }), over: ring }),
    };
  };
  return { leg, near, far: k.F.far };
}
/** A bare foot, flat on the ground: a long sole, the ankle bone, five toes, the big one apart. */
function foot(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17);
  // (one clean outline seen from the side: the ankle going into the top of the foot behind the arch, a round heel, the instep sloping to the toes, a flat sole)
  const side: [number, number][] = [[-7, 188], [-8.6, 196], [-14, 200.4], [-16.4, 205.4], [-14.4, 210.4], [-6, 211.6], [10, 211.2], [24, 211.2], [33, 211], [38.6, 209], [39.4, 205.6], [37, 203], [30, 202.4], [22, 200.6], [12, 197], [6, 193], [5, 188]];
  const out = poly(soften(side.map(([z, y]) => v.at(P(0, y, z))), 5));
  const toe = (z: number, y0: number) => { const [x0, y1] = v.at(P(0, y0, z)), [x2, y2] = v.at(P(0, y0 + 4.6, z + 0.6)); return `M${n(x0)},${n(y1)}L${n(x2)},${n(y2)}`; };
  const nail = v.at(P(0, 205.4, 36));
  return k.foot(i, mass([out], SKIN, { dx: -3, dy: -1.6, hi: 1.6, over: line([toe(31, 204.6), toe(26.4, 203.6)].join(''), SKIN.ink!, 1.2, ' stroke-opacity=".55"') + fill(poly(oval(nail[0], nail[1], 2.2, 1.6, 12)), SKIN.hi!, ' fill-opacity=".85"') + line(poly(soften([v.at(P(0, 199, -9.6)), v.at(P(0, 202.6, -12)), v.at(P(0, 206.6, -12.4))], 2), false), SKIN.sh!, 1.4, ' stroke-opacity=".45"') }));
}
/** The shirt, its round neck and a short opening with three buttons; a line where each side seam pulls. */
function shirt(k: Kit, f: Fig): string {
  const v = k.F.view, head = headShade(f, v, k.F.pose, 3, 12), neck = SHIRT.patch(soften([[-24, 46], [-18, 58], [0, 63], [18, 58], [24, 46]], 6), v);
  const placket = SHIRT.line([[0, 60], [0, 96]], v), buttons = [70, 81, 92].map((y) => mass([SHIRT.decal(0, y, oval(0, 0, 2.6, 2.6, 18), v)], { ...CAP, inkW: 0.9 }, { dx: -0.6, dy: -0.6, hi: 0 })).join('');
  const pulls = [[[-52, 112], [-62, 102], [-74, 99]], [[56, 114], [68, 104], [80, 101]], [[-30, 130], [-36, 140], [-34, 149]], [[34, 132], [40, 141], [38, 149]]].map((q) => SHIRT.fold(q as P2[], v, 4.2));
  const hem = line(SHIRT.ring(() => 149, v), NAVY.hi!, 2, ' stroke-opacity=".55"');
  const seam = [-1, 1].filter((d) => SHIRT.face(d * 62, 76, v) > 0.05).map((d) => SHIRT.line(soften([[d * 50, 56], [d * 60, 66], [d * 64, 80], [d * 66, 96]], 6), v)).join('');
  pulls.push(...[-1, 1].flatMap((d) => [[[d * 68, 100], [d * 58, 92], [d * 46, 90]], [[d * 70, 110], [d * 58, 106], [d * 44, 108]]].map((q) => SHIRT.fold(q as P2[], v, 3.4))));
  return mass([SHIRT.outline(v, 48, hemY)], NAVY, { ...lit(round(SHIRT, v, 0.36), 'cloth', NAVY, { k: 0.8 }), cut: neck, cast: [head, ...pulls], marks: fill(pulls.join(''), NAVY.ink!, ' fill-opacity=".5"') + hem })
    + line(placket, NAVY.ink!, 2.2) + buttons;
}
/** The nose clip, off his face: a smooth wooden clip on a thin cord round his neck, resting on his chest beside the beard. */
function cord(k: Kit): string {
  const v = k.F.view, T = -v.deg * 0.4 - 6, A = SHIRT.line(soften([[T - 24, 50], [T - 22, 66], [T - 12, 84], [T, 96]], 8), v), B = SHIRT.line(soften([[T + 24, 50], [T + 22, 66], [T + 12, 84], [T, 96]], 8), v);
  const T0 = -v.deg * 0.4 - 6;
  if (SHIRT.face(T0, 96, v) < 0.1) return '';
  const [[x, y]] = k.F.body(SHIRT.pt(T0, 104, 2)), legW = (d: number) => poly(soften([[x + d * 1.5, y - 12], [x + d * 8.4, y - 10.5], [x + d * 10, y + 10.5], [x + d * 7.8, y + 17], [x + d * 2.6, y + 16.2], [x + d * 1.3, y - 2.6]], 3));
  const shadow = fill(poly(oval(x + 3, y + 5, 12, 14, 24)), NAVY.sh!, ' fill-opacity=".35"');
  return line(A + B, '#3A1E12', 1.5, ' stroke-opacity=".85"') + shadow + [-1, 1].map((d) => mass([legW(d)], WOOD, { dx: -1, dy: -1.4, hi: 1 })).join('') + mass([poly(oval(x, y - 12, 5.4, 4.4, 18))], ROPE, { dx: -0.6, dy: -0.8, hi: 0.6 });
}
/** The rope round his waist, its twist, and a neat reef knot in front with two short whipped ends. */
function belt(k: Kit): string {
  const v = k.F.view, twist = Array.from({ length: 40 }, (_, j) => j * 9 - 180).filter((t) => BELT.face(t, 123, v) > 0.15).map((t) => BELT.line([[t - 3, 119], [t + 3, 127]], v)).join('');
  return mass([BELT.outline(v)], ROPE, { ...lit(round(BELT, v, 0.4), 'cloth', ROPE, { k: 0.6 }), over: line(twist, STRAND, 1.8) });
}
function knot(k: Kit): string {
  const v = k.F.view; if (BELT.face(KNOT, 123, v) < 0.1) return ''; const [[x, y]] = k.F.body(BELT.pt(KNOT, 123, 3));
  const tail = (dx: number, len: number, lean: number) => { const P = soften([[x + dx, y + 4], [x + dx + lean * 0.4, y + 4 + len * 0.5], [x + dx + lean, y + 4 + len]], 6); return mass([rope(P, P.map(() => 3.2), true)], ROPE, { dx: -1.4, dy: -1.6, over: line(`M${n(P[P.length - 1][0] - 3.3)},${n(P[P.length - 1][1] - 5)}l6.6,0`, ROPE.ink!, 1.8) }); };
  return tail(-3, 15, -4) + tail(4, 19, 3) + mass([poly(oval(x, y, 7, 6, 28))], ROPE, { dx: -2.4, dy: -2.4, over: line(`M${n(x - 5.4)},${n(y - 1.4)}Q${n(x)},${n(y + 3)} ${n(x + 5.4)},${n(y - 1.4)}`, ROPE.ink!, 1.6, ' stroke-opacity=".7"') });
}

// ---------- his head: the knitted cap, the clip on his nose
/** The cap: a dome of white knit sitting down to his brow and over his ears' tops, a ribbed band at its edge. */
const CAPL = new Lathe([[-84, 0.5, 0.5, 0, -4], [-82.4, 18, 17, 0, -4], [-78, 34, 33, 0, -4], [-71, 46, 45, 0, -4], [-62, 54, 53, 0, -4], [-52, 58.4, 57.4, 0, -4], [-43, 60, 59, 0, -4], [-36, 60.4, 59.4, 0, -5], [-28, 59, 57, 0, -6], [-20, 56.4, 54.4, 0, -7], [-12, 52, 50, 0, -8]]);
/** Its edge: down at the brow in front, low behind the ears and over the nape. */
const capEdge = (t: number) => -37 + 24 * ((1 - Math.cos((t * Math.PI) / 180)) / 2) ** 1.5;
function cap(v: View): string {
  const out = CAPL.outline(v, undefined, capEdge), rows = [-76, -66, -56].map((y) => line(CAPL.ring(() => y, v), CAP.sh!, 1.3, ' stroke-opacity=".28"')).join('');
  const dots = Array.from({ length: 24 }, (_, j) => j * 15 - 180).filter((t) => CAPL.face(t, -47, v) > 0.25).map((t) => fill(CAPL.decal(t, -47, oval(0, 0, 1.6, 1.6, 10), v), '#B8B0D6')).join('');
  return mass([out], CAP, { ...lit(round(CAPL, v, 0.4), 'knit', CAP), over: rows + dots + line(Array.from({ length: 30 }, (_, j) => j * 12 - 180).filter((t) => CAPL.face(t, capEdge(t) - 3, v) > 0.2).map((t) => CAPL.line([[t, capEdge(t) - 5], [t, capEdge(t)]], v)).join(''), CAP.sh!, 1.1, ' stroke-opacity=".35"') });
}
/** The clip divers pinch their nose with: two pads of dark wood joined by a bow over the bridge. */
function clip(v: View): string {
  const at = (x: number, y: number, z: number) => v.at([x, y, z]), [hx, hy] = at(0, 3, 58), pad = (d: number) => { const [x, y] = at(d * 6.4, 13, 54); return mass([poly(oval(x, y, 3.2, 4.6, 18))], WOOD, { dx: -0.8, dy: -1.2, hi: 0.8 }); };
  const arm = (d: number) => { const [x, y] = at(d * 6, 12, 55); return soften([[hx, hy], [(hx + x) / 2 + d * 2.2, (hy + y) / 2], [x, y]], 5); };
  return [-1, 1].map((d) => mass([rope(arm(d), arm(d).map(() => 1.7))], WOOD, { dx: 0, dy: -0.6, hi: 0 })).join('') + pad(-1) + pad(1) + mass([poly(oval(hx, hy, 2.6, 2.6, 14))], WOOD, { dx: -0.5, dy: -0.8, hi: 0.6 });
}

// ---------- the pearl, on its own bone: drawn round its middle
const PC: V3 = [-118, 126, 0], R = 84;
function pearlArt(): string {
  const [cx, cy] = PC, O = poly(oval(cx, cy, R, R, 72)), arc = (k: number, a0: number, a1: number) => { let d = ''; for (let a = a0; a <= a1; a += 4) { const q = (a * Math.PI) / 180; d += `${d ? 'L' : 'M'}${n(cx + Math.cos(q) * R * k)},${n(cy + Math.sin(q) * R * k)}`; } return d; };
  return `<defs><radialGradient id="pdcP" cx="${n(cx - R * 0.35)}" cy="${n(cy - R * 0.4)}" r="${n(R * 1.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFBF2"/><stop offset=".42" stop-color="#F8EEDF"/><stop offset=".7" stop-color="#E4D3DC"/><stop offset="1" stop-color="#BFA6C0"/></radialGradient>`
    + `<radialGradient id="pdcF" cx="${n(cx + R * 0.1)}" cy="${n(cy + R * 1.05)}" r="${n(R * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient></defs>`
    + `<path d="${O}" fill="url(#pdcP)"/>` + inside(O, `<circle cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="url(#pdcF)"/><path d="${arc(0.84, 205, 262)}" fill="none" stroke="#F2C0D0" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/><path d="${arc(0.84, 262, 300)}" fill="none" stroke="#C8E8E4" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/>`)
    + `<ellipse cx="${n(cx - R * 0.4)}" cy="${n(cy - R * 0.44)}" rx="${n(R * 0.15)}" ry="${n(R * 0.08)}" fill="#FFFFFF" transform="rotate(-38 ${n(cx - R * 0.4)} ${n(cy - R * 0.44)})"/><path d="${O}" fill="none" stroke="#54394A" stroke-width="2.8"/>`;
}
const pearlShadow = () => `<ellipse cx="${n(PC[0] + 6)}" cy="${n(PC[1] + R + 2)}" rx="${n(R * 0.7)}" ry="9" fill="#2A3A5A" fill-opacity=".24"/>`;

/** Laid round a big ball: fingers spread a little and bent along its curve. */
const CUP: Shape = { ...HANDS.flat, F: [[9, 21, 0.16, 6], [-0.6, 24, 0.04, 6.2], [-9.6, 22, -0.08, 5.9], [-16.4, 16.5, -0.2, 5.1]], curl: 0.5, bend: 0.32, thin: 0.6, press: 0.55, thumb: [[-11, 5], [-4, 11], [3, 15.5], [9, 18]] };
const HTONE: Tone = { c: SKIN.c, sh: SKIN.sh, op: 0.95, ink: SKIN.ink, inkW: 1.5 } as Tone;

// ---------- the key poses, held long enough to look at
const T = { hug: 1.5, shove: 3.0, push: 4.5, end: 6 };
const WAVE: Pose = { a0: 178, b0: 164, f0: 46, w0: 20, a1: -64, b1: 256, w1: 0, s0: -4, s1: -12, hp: 4, hr: -12, hy: -14, hh: -6, tall: 1.09, py: -10, bend: -6, bend2: -6, roll: -14, px: 10, heel0: 30, heel1: 20, x0: 2, x1: 34, y0: 0, y1: -38, twist: 0, qx: 0, qy: 0 };
const HUG: Pose = { a0: 172, b0: 224, f0: 44, w0: 20, a1: -150, b1: 186, f1: 50, s0: 4, s1: 6, hp: -4, hr: -30, hy: -20, hh: 8, tall: 0.92, py: 18, bend: 8, bend2: 8, heel0: 10, heel1: 30, x0: 0, x1: 44, y0: 0, y1: -46, twist: 0, roll: -40, px: 22, qx: 16, qy: 0 };
const SHOVE: Pose = { a0: 192, b0: 188, f0: 52, w0: -14, a1: -162, b1: 192, f1: 52, w1: -14, s0: -6, s1: -8, hp: 34, hr: -4, hy: -30, hh: 14, tall: 1.0, py: 20, bend: -8, bend2: -8, heel0: 0, heel1: 56, x0: 30, x1: 88, y0: 0, y1: 0, twist: 0, roll: -30, px: 64, qx: 0, qy: 0 };
const PUSH: Pose = { a0: 180, b0: 178, f0: 52, w0: -10, a1: -330, b1: 132, f1: 40, w1: 0, s0: -8, s1: -6, hp: 14, hr: 12, hy: 30, hh: -6, tall: 1.06, py: -2, bend: 10, bend2: 8, heel0: 40, heel1: 0, x0: 10, x1: 70, y0: 0, y1: 0, twist: 26, roll: 12, px: 62, qx: -10, qy: 0 };
// The film (the stills are its key poses): he is proud of his pearl and cannot leave it alone; the pearl has a will of its own.
// Hips lead every push (the arms come 0.06 s later); the feet slip and step.
const F_ = { hug: 1.5, wind: 2.65, shove: 2.95, slip: 3.65, back: 4.2, land: 4.55, dig: 5.2, plant: 5.5, heave: 6.0, step: 6.25, shoo: 6.95, comes: 7.75, hug2: 8.55, wave: 9.75, end: 10.4 };
/** The hem comes late: after each big move it swings on for about half a second (`hem` > 0 pushes it to his back). Pure in time. */
const HEM_EVENTS: [number, number][] = [[0.05, -0.5], [F_.hug, -0.8], [F_.shove, -1], [F_.slip, 0.5], [F_.back, 1.2], [F_.dig, -0.9], [F_.heave, -1], [F_.shoo, 0.6], [F_.hug2, -0.8], [F_.wave, 0.5]];
function hemAt(t: number): number {
  let r = 0;
  for (const [te, A] of HEM_EVENTS) for (const d of [t - te, t - te + F_.end]) if (d > 0.12 && d < 1.8) { const e = d - 0.12; r += A * Math.exp(-e / 0.2) * Math.sin((2 * Math.PI * e) / 0.46 + 0.35) / Math.sin(0.95); }
  return Math.max(-1.4, Math.min(1.4, r));
}
const HEM_LAG = { by: 'hem', d: (_p: V3, _x: number, y: number): V3 => { const q = soft((y - 128) / 26); return [7 * q, -1.6 * q * q, 0]; } };
// ---------- round 4 story, rough poses first: proud, shoulder bounce and sit, back push and fall, it chases him (running on top), sitting on top
const SIT: Pose = { a0: 50, b0: 70, f0: 46, w0: 0, a1: 40, b1: 70, f1: 46, w1: 0, s0: 0, s1: 0, hp: -6, hr: 16, hy: -12, hh: 0, tall: 0.9, py: 54, bend: -10, bend2: -8, roll: -20, px: 70, heel0: -30, heel1: -30, x0: -70, x1: -40, y0: -10, y1: 0, twist: 0, qx: 0, qy: 0 };
const BACK: Pose = { a0: 168, b0: 146, f0: 46, w0: 0, a1: 176, b1: 150, f1: 46, w1: 0, s0: -6, s1: -6, hp: -10, hr: 14, hy: 34, hh: -4, tall: 1.02, py: 10, bend: -12, bend2: -10, roll: -28, px: 52, heel0: 30, heel1: 40, x0: 84, x1: 130, y0: 0, y1: 0, twist: 0, qx: 0, qy: 0 };
const RUN: Pose = { a0: 250, b0: 296, f0: 46, w0: 0, a1: -36, b1: 8, f1: 46, w1: 0, s0: 0, s1: 0, hp: -4, hr: 8, hy: 10, hh: -6, tall: 1.04, py: -146, bend: -4, bend2: -4, roll: -6, px: -118, heel0: 20, heel1: 30, x0: -134, x1: -100, y0: -184, y1: -152, twist: 0, qx: 0, qy: 0 };
const TOP: Pose = { a0: 140, b0: 112, f0: 46, w0: 0, a1: 40, b1: 70, f1: 46, w1: 0, s0: 0, s1: 0, hp: 24, hr: -10, hy: -18, hh: 0, tall: 0.92, py: -86, bend: 10, bend2: 8, roll: -6, px: -110, heel0: 0, heel1: 0, x0: -170, x1: -146, y0: -84, y1: -80, twist: 0, qx: 0, qy: 0 };
const ROUGH = true;
const LEAD = { a0: 0.06, a1: 0.06, b0: 0.08, b1: 0.08, hy: 0.05, hp: 0.05 };
const beats: Move[] = [
  { at: 0.05, in: 0.4, feel: 'pop', to: WAVE },
  { at: F_.hug, in: 0.35, feel: 'soft', to: HUG },
  // (wind up: sinks into the hips, the pearl not moving yet)
  { at: F_.wind, in: 0.26, feel: 'soft', to: { ...SHOVE, roll: -20, py: 20, tall: 0.96, px: 72, x0: 44, y0: -16, x1: 84, hp: 20 } },
  // (the shove: heavier than he thought, it barely gives)
  { at: F_.shove, in: 0.22, feel: 'pop', to: { ...SHOVE, qx: -6, px: 58, x0: 30, y0: 0 }, lag: LEAD },
  // (his back foot slips out behind him)
  { at: F_.slip, in: 0.14, feel: 'snap', to: { x1: 106, py: 28, roll: -36, heel1: 70 } },
  // (it rolls back at him: pushed up and back, the front foot lifts)
  { at: F_.back, in: 0.3, feel: 'pop', to: { ...SHOVE, qx: 40, px: 106, roll: -10, bend: -2, bend2: -2, tall: 1.04, py: 8, x0: 70, x1: 120, y0: -30, heel0: 20, heel1: 30, hp: 4, hy: -14 } },
  { at: F_.land, in: 0.16, feel: 'snap', to: { x0: 80, y0: 0, py: 14, heel0: 0 } },
  // (digs in again: hips first, low)
  { at: F_.dig, in: 0.3, feel: 'soft', to: { ...SHOVE, qx: 12, px: 76, roll: -34, bend: -10, bend2: -10, x0: 52, x1: 96, y1: -20, py: 24 }, lag: LEAD },
  { at: F_.plant, in: 0.14, feel: 'snap', to: { x1: 104, y1: 0, heel1: 60 } },
  // (the heave: the pearl gives way and rolls off; he steps after it)
  { at: F_.heave, in: 0.26, feel: 'pop', to: { ...SHOVE, qx: -26, px: 44, roll: -26, x0: 26, y0: -22, x1: 92 }, lag: LEAD },
  { at: F_.step, in: 0.16, feel: 'snap', to: { x0: 14, y0: 0, x1: 76, heel1: 40 } },
  // (proud: one hand on it, the other on his hip)
  { at: F_.shoo, in: 0.36, feel: 'soft', to: { ...PUSH, qx: -30, px: 32, x0: -20, x1: 40, y1: -18 } },
  // (it rolls slowly back to him by itself, and he cannot help hugging it)
  { at: F_.comes, in: 0.75, feel: 'drift', to: { ...PUSH, qx: 0, px: 62, roll: 4, hy: 10, hp: 6, y1: 0 } },
  { at: F_.hug2, in: 0.4, feel: 'pop', to: HUG },
  { at: F_.wave, in: 0.5, feel: 'soft', to: 'rest', near: true },
];

const roughBeats: Move[] = [...[WAVE, SIT, BACK, RUN, TOP].map((to, k): Move => ({ at: 0.05 + k * 1.5, in: 0.3, feel: 'soft', to })), { at: 7.6, in: 0.3, feel: 'soft', to: 'rest', near: true }];
export const pearldiverC: Costume = {
  id: 'pearldiverC', who: { body: 0, skin: 4, hair: 1, beard: 2 }, stance: STANCE, heads: [0], swaps: [],
  own: () => ({ pearlB: { on: 'world', at: PC } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), W: [number, number, number] = [22, 19.5, 17.5], dS = deepLathe(SHIRT, v, 0.84);
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const sleeve = (i: 0 | 1): Piece[] => !i ? openArm(k, i, W, NAVY, -1) as Piece[] : [...inkArm(k, i, W, NAVY, { name: `ink${i}` }), k.arm(i, W, NAVY, { band: [2.6, 13], name: `arm${i}` })];
    const end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 19, NAVY.ink!, bend(i)), ...cuffLine(k, i, 17.5, NAVY), clothCuff(k, i, { tone: NAVY2, trim: ROPE.c, w: [15, 18.5], long: 16, back: 11 })];
    const hand = (i: 0 | 1, side: 1 | -1) => k.hand(i, { side, tone: HTONE, press: '#9C7FB2', shapes: { cup: CUP } });
    return [
      ...k.floor({ rx: 96 }),
      { name: 'pshadow', svg: pearlShadow(), on: 'pearlB', cell: 60, placed: true },
      ...hand(1, 1), ...sleeve(1), ...end(1),
      { name: 'pearl', svg: pearlArt(), on: 'pearlB', cell: 60, placed: true },
      t.leg(t.far), foot(k, t.far), t.leg(t.near), foot(k, t.near),
      { name: 'shirt', svg: shirt(k, f), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(), HEM_LAG], cell: 8 },
      { name: 'cord', svg: cord(k), on: (p) => F.trunk(p[1]), deep: dS, cell: 12 },
      { name: 'belt', svg: belt(k), on: (p) => F.trunk(p[1]), deep: deepLathe(BELT, v), cell: 9 },
      { name: 'knot', svg: knot(k) || undefined, on: (p) => F.trunk(p[1]), deep: deepLathe(BELT, v), cell: 20 },
      ...hand(0, -1), ...sleeve(0), ...end(0),
      HEAD,
    ];
  },
  head(f, v) {
    const shade = fill(shift(CAPL.outline(v, (t) => capEdge(t) - 10, capEdge), 2, 5), '#3A2E58', ' fill-opacity=".25"');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, shade), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'cap', svg: cap(v), deep: () => v.z([0, 0, 0]) + 26, on: 'head', cell: 12 },
    ];
  },
  play: {
    open: 0, loop: ROUGH ? 8.2 : F_.end, base: { ...Object.fromEntries(Object.entries(WAVE).filter(([c]) => !/^[abfwu][01]$/.test(c))), qx: 0, qy: 0 }, beats: ROUGH ? roughBeats : beats,
    faces: {
      proud: { xp: 'happy', gaze: [0.3, 0], act: { mouth: 'cheer' } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      push: { xp: 'happy', gaze: [-1, 0.7], act: { mouth: 'grit', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true }, low: [0.7, 0.7] } },
      shoo: { xp: 'happy', gaze: [0.6, 0], act: { mouth: 'part' } },
      oops: { xp: 'wow', gaze: [0.6, 0.6], act: { mouth: 'gasp' } },
      wow: { xp: 'wow', gaze: [-0.8, 0.2], act: { mouth: 'gasp' } },
    },
    mood: ROUGH ? [[0, 'proud'], [1.6, 'oops'], [3.1, 'push'], [4.6, 'wow'], [6.1, 'bliss'], [7.6, 'proud']] : [[0, 'proud'], [F_.hug - 0.2, 'bliss'], [F_.wind, 'push'], [F_.slip - 0.04, 'oops'], [F_.back - 0.04, 'wow'], [F_.dig - 0.1, 'push'], [F_.shoo - 0.1, 'shoo'], [F_.comes + 0.1, 'wow'], [F_.hug2 - 0.1, 'bliss'], [F_.wave - 0.1, 'proud'], [F_.end, 'proud']],
    hands: [[[0, 'cup'], [F_.shoo - 0.1, 'flat'], [F_.hug2 - 0.2, 'cup']], [[0, 'open'], [F_.hug - 0.2, 'cup'], [F_.shoo - 0.1, 'fist'], [F_.hug2 - 0.2, 'cup'], [F_.wave - 0.1, 'open']]],
    own(q: Now) { const { P, C } = q; q.p.hem = hemAt(q.t % F_.end); P.pearlB = mat(turned(0), [PC[0] + (C.qx ?? 0), PC[1] + (C.qy ?? 0), 0]); },
  },
  film: { bg: '86CFC6', at: [-14, 84], high: 480 },
};
void soft; void deepEgg;
