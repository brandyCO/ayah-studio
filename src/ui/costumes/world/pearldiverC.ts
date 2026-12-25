// The pearl diver, round two, drawn again on the newest kit: a sun-browned man in a navy shirt to his thigh, white
// trousers rolled to the calf, bare feet, a white knitted cap and the wooden clip divers wear on the nose; a rope round his
// waist, knotted in front. And a pearl as big as half of him.
// Its shape in plain black: a round moon beside a lean man who leans on it, hugs it, shoves it.
// His feeling: it is his. It is too big for anyone, and it is his.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade, type Fig } from '../common';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round } from '../kit/stuff';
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
const SHIRT = new Lathe([[46, 27, 25], [56, 43, 36], [70, 54, 44], [90, 53, 43], [108, 49, 41], [126, 50, 42], [138, 53.5, 44.5], [148, 55.5, 46], [152, 54.5, 45]]);
/** The rope round his waist. */
const BELT = new Lathe([[117, 50, 42], [119.5, 52.6, 44.4], [123, 53.4, 45.2], [126.5, 52.6, 44.4], [129, 50, 42]]);
const KNOT = 34;

const STANCE: Stance<SuitPose> = { deg: 22, pose: {
  still: true, xp: 'happy', post: { hip: -12, chest: 8, hips: 0.12, shoulders: -0.16 },
  arms: [{ s: [-44, 84, 0], e: [-92, 70, 10], h: [-140, 40, 20] }, { s: [44, 86, 0], e: [88, 54, 6], h: [104, -8, 10] }],
  legs: [[[-22, 138, 2], [-32, 168, 8], [-38, 199, 8]], [[22, 138, 0], [38, 168, 6], [50, 199, -4]]], feet: [{ yaw: 40 }, { yaw: -36 }],
  head: { turn: -12, tilt: 6, y: -1, gaze: [0.3, 0] },
} };

// ---------- the trousers: wide, white, rolled up to his calf
const leg3 = (d: number, [X, Y, Z]: P3, rows: [number, number, number, number, number][]) => new Lathe(rows.map(([y, a, b, x, z]) => { const k = Math.min(1, Math.max(0, (y - 124) / 72)); return [y + Y * k, a, b, d * x + X * k, z + Z * k]; }));
function trousers(k: Kit) {
  const v = k.F.view, H = k.F.pose, near = k.F.near, off = (i: number): P3 => { const a = H.legs[i][2], d = i ? 1 : -1; return [a[0] - d * 34, a[1] - 199, a[2] - 2]; };
  const L = [0, 1].map((i) => leg3(i ? 1 : -1, off(i), [[110, 8, 20, 21, 0], [122, 26, 34, 23, 0], [138, 36, 40, 25, 0], [154, 38, 39, 27, 0], [166, 32, 32, 30, 1], [176, 23, 24, 32, 1], [182, 18.5, 19.5, 33, 1]]));
  const roll = [0, 1].map((i) => leg3(i ? 1 : -1, off(i), [[177, 18, 19, 32.5, 1], [179, 20.5, 21.5, 32.5, 1], [182.4, 21.4, 22.4, 33, 1], [185.6, 20, 21, 33, 1], [187, 16.5, 17.5, 33, 1]]));
  const shin = [0, 1].map((i) => leg3(i ? 1 : -1, off(i), [[180, 14, 15, 33, 1], [188, 12.6, 13.4, 33.5, 2], [196, 10.4, 11.4, 34, 2], [201, 10, 11, 34, 2]]));
  const leg = (i: 0 | 1): Piece => {
    const l = L[i], d = i ? 1 : -1, crease: string[] = [];
    for (const [t, y1, b] of [[-90, 160, 7], [-40, 150, -8], [10, 166, 7], [60, 152, -7], [110, 162, 6]]) crease.push(l.fold([[t * d, 130], [(t + b * 0.5) * d, (130 + y1) / 2], [(t + b * 2) * d, y1]], v, 4.6));
    return { name: `leg${i}`, svg: mass([l.outline(v)], LINEN, { ...lit(round(l, v, 0.36), 'cloth', LINEN, { k: 0.75 }), cast: [shift(SHIRT.outline(v, 134, 152), 0, 8), ...crease, ...(i === near ? [] : [shift(L[near].outline(v), 6, 4)])], marks: fill(crease.join(''), LINEN.ink!, ' fill-opacity=".4"') }), on: k.F.bag(i, 0.26, 6), deep: deepLathe(l, v), cell: 8 };
  };
  const cuff = (i: 0 | 1): Piece => { const r = roll[i]; return { name: `roll${i}`, svg: mass([r.outline(v)], LINEN, { ...lit(round(r, v, 0.36), 'cloth', LINEN, { k: 0.3 }), over: line(r.ring(() => 182.4 + off(i)[1] * 0.8, v), LINEN.sh!, 1.6, ' stroke-opacity=".5"') }), on: `cuff${i}`, cell: 40 }; };
  const calf = (i: 0 | 1): Piece => { const s = shin[i]; return { name: `shin${i}`, svg: mass([s.outline(v)], SKIN, { dx: -4, dy: 0, hi: 2 }), on: `cuff${i}`, cell: 40 }; };
  return { leg, cuff, calf, near, far: k.F.far };
}
/** A bare foot, flat on the ground: a long sole, the ankle bone, five toes, the big one apart. */
function foot(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17);
  const sole = new Egg(P(0, 205, 9), [13.5, 7.4, 27], -4, yaw), heel = new Egg(P(0, 203, -10), [11.5, 9, 11], 0, yaw), ball = new Egg(P(0, 206.4, 26), [14.6, 5.6, 9], 0, yaw);
  const toes = [[-7.5, 34.5, 5, 4.4], [-1.5, 35.6, 3.6, 3.4], [3.6, 35, 3.3, 3.1], [8, 33.6, 3, 2.9], [11.6, 31.6, 2.7, 2.6]].map(([x, z, r, h]) => new Egg(P(x, 208.4 - h * 0.4, z), [r, h, r * 1.2], 0, yaw));
  const shadow = fill(poly(oval(v.x(P(0, 212, 10)), 212.6, 24, 4.6, 32)), '#5A3A4A', ' fill-opacity=".22"');
  const nails = toes.slice(0, 3).map((e) => fill(e.decal([0, -0.55, 0.65], oval(0, 0, 1.6, 1.2, 12), v, 0.2), SKIN.hi!, ' fill-opacity=".9"')).join('');
  return k.foot(i, shadow + mass([heel.outline(v), sole.outline(v), ball.outline(v), ...toes.map((e) => e.outline(v))], SKIN, { dx: -3, dy: -1.6, hi: 1.6, over: nails + line(toes.slice(1).map((e) => { const [x, y] = v.at(e.pt([-0.9, -0.3, 0.2])); return `M${n(x)},${n(y - 2.4)}v4`; }).join(''), SKIN.ink!, 1, ' stroke-opacity=".6"') }));
}
/** The shirt, its round neck and a short opening with three buttons; a line where each side seam pulls. */
function shirt(k: Kit, f: Fig): string {
  const v = k.F.view, head = headShade(f, v, k.F.pose, 3, 12), neck = SHIRT.patch(soften([[-24, 46], [-18, 58], [0, 63], [18, 58], [24, 46]], 6), v);
  const placket = SHIRT.line([[0, 60], [0, 96]], v), buttons = [70, 81, 92].map((y) => mass([SHIRT.decal(0, y, oval(0, 0, 2.6, 2.6, 18), v)], { ...CAP, inkW: 0.9 }, { dx: -0.6, dy: -0.6, hi: 0 })).join('');
  const pulls = [[[-52, 112], [-62, 102], [-74, 99]], [[56, 114], [68, 104], [80, 101]], [[-30, 130], [-36, 140], [-34, 149]], [[34, 132], [40, 141], [38, 149]]].map((q) => SHIRT.fold(q as P2[], v, 4.2));
  const hem = line(SHIRT.ring(() => 149, v), NAVY.hi!, 2, ' stroke-opacity=".55"');
  const seam = [-1, 1].filter((d) => SHIRT.face(d * 62, 76, v) > 0.05).map((d) => SHIRT.line(soften([[d * 50, 56], [d * 60, 66], [d * 64, 80], [d * 66, 96]], 6), v)).join('');
  pulls.push(...[-1, 1].flatMap((d) => [[[d * 68, 100], [d * 58, 92], [d * 46, 90]], [[d * 70, 110], [d * 58, 106], [d * 44, 108]]].map((q) => SHIRT.fold(q as P2[], v, 3.4))));
  return mass([SHIRT.outline(v, 48, 152)], NAVY, { ...lit(round(SHIRT, v, 0.36), 'cloth', NAVY, { k: 0.8 }), cut: neck, cast: [head, ...pulls], marks: fill(pulls.join(''), NAVY.ink!, ' fill-opacity=".5"') + hem })
    + line(placket, NAVY.ink!, 2.2) + buttons + line(seam, NAVY.ink!, 1.6, ' stroke-opacity=".6"');
}
/** The nose clip, off his face: a smooth wooden clip on a thin cord round his neck, resting on his chest beside the beard. */
function cord(k: Kit): string {
  const v = k.F.view, A = SHIRT.line(soften([[-22, 50], [-30, 66], [-40, 84], [-44, 94]], 8), v), B = SHIRT.line(soften([[22, 50], [4, 70], [-26, 88], [-44, 94]], 8), v);
  if (SHIRT.face(-44, 96, v) < 0.1) return '';
  const [[x, y]] = k.F.body(SHIRT.pt(-44, 100, 2)), body = poly(soften([[x - 7, y - 4], [x + 7, y - 4], [x + 8, y + 2], [x + 3, y + 7], [x - 3, y + 7], [x - 8, y + 2]], 3));
  return line(A + B, '#3A1E12', 1.5, ' stroke-opacity=".85"') + mass([body], WOOD, { dx: -1.2, dy: -1.6, hi: 1, over: line(`M${n(x)},${n(y - 3)}V${n(y + 6)}`, WOOD.ink!, 1.2, ' stroke-opacity=".6"') });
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
const CAPL = new Lathe([[-84, 0.5, 0.5, 0, -4], [-82.4, 18, 17, 0, -4], [-78, 34, 33, 0, -4], [-71, 46, 45, 0, -4], [-62, 54, 53, 0, -4], [-52, 58.4, 57.4, 0, -4], [-43, 60, 59, 0, -4], [-36, 60.4, 59.4, 0, -6]]);
function cap(v: View): string {
  const out = CAPL.outline(v), rows = [-76, -66, -56].map((y) => line(CAPL.ring(() => y, v), CAP.sh!, 1.3, ' stroke-opacity=".28"')).join('');
  const dots = Array.from({ length: 24 }, (_, j) => j * 15 - 180).filter((t) => CAPL.face(t, -47, v) > 0.25).map((t) => fill(CAPL.decal(t, -47, oval(0, 0, 1.6, 1.6, 10), v), '#B8B0D6')).join('');
  return mass([out], CAP, { ...lit(round(CAPL, v, 0.4), 'knit', CAP), over: rows + dots + line(Array.from({ length: 30 }, (_, j) => j * 12 - 180).filter((t) => CAPL.face(t, -40, v) > 0.2).map((t) => CAPL.line([[t, -42], [t, -37]], v)).join(''), CAP.sh!, 1.1, ' stroke-opacity=".35"') });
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
const WAVE: Pose = { a0: 178, b0: 164, f0: 46, w0: 20, a1: -64, b1: -104, w1: 0, s0: -4, s1: -12, hp: 4, hr: -12, hy: -14, hh: -6, tall: 1.09, py: -10, bend: -6, bend2: -6, roll: -14, px: 10, heel0: 30, heel1: 20, x0: 2, x1: 34, y0: 0, y1: -38, twist: 0, qx: 0, qy: 0 };
const HUG: Pose = { a0: 172, b0: 224, f0: 44, w0: 20, a1: 210, b1: 186, f1: 50, s0: 4, s1: 6, hp: -4, hr: -30, hy: -20, hh: 8, tall: 0.92, py: 18, bend: 8, bend2: 8, heel0: 10, heel1: 30, x0: 0, x1: 44, y0: 0, y1: -46, twist: 0, roll: -40, px: 22, qx: 16, qy: 0 };
const SHOVE: Pose = { a0: 192, b0: 188, f0: 52, w0: -14, a1: 198, b1: 192, f1: 52, w1: -14, s0: -6, s1: -8, hp: 34, hr: -4, hy: -30, hh: 14, tall: 1.0, py: 20, bend: -8, bend2: -8, heel0: 0, heel1: 56, x0: 30, x1: 88, y0: 0, y1: 0, twist: 0, roll: -30, px: 64, qx: 0, qy: 0 };
const PUSH: Pose = { a0: 180, b0: 178, f0: 52, w0: -10, a1: 30, b1: 132, f1: 40, w1: 0, s0: -8, s1: -6, hp: 14, hr: 12, hy: 30, hh: -6, tall: 1.06, py: -2, bend: 10, bend2: 8, heel0: 40, heel1: 0, x0: 10, x1: 70, y0: 0, y1: 0, twist: 26, roll: 12, px: 62, qx: -10, qy: 0 };
const beats: Move[] = [
  { at: 0.05, in: 0.2, feel: 'soft', to: WAVE },
  { at: T.hug, in: 0.3, feel: 'soft', to: HUG },
  { at: T.shove, in: 0.3, feel: 'soft', to: SHOVE },
  { at: T.push, in: 0.3, feel: 'soft', to: PUSH },
  { at: T.end, in: 0.4, feel: 'soft', to: 'rest' },
];

export const pearldiverC: Costume = {
  id: 'pearldiverC', who: { body: 0, skin: 4, hair: 1, beard: 2 }, stance: STANCE, heads: [0], swaps: [],
  own: () => ({ pearlB: { on: 'world', at: PC } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), W: [number, number, number] = [22, 19.5, 17.5], dS = deepLathe(SHIRT, v, 0.84);
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, NAVY, { name: `ink${i}` }), k.arm(i, W, NAVY, { band: [2.6, 13], name: `arm${i}` })];
    const end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 19, NAVY.ink!, bend(i)), ...cuffLine(k, i, 17.5, NAVY), clothCuff(k, i, { tone: NAVY2, trim: ROPE.c, w: [15, 18.5], long: 16, back: 11 })];
    const hand = (i: 0 | 1, side: 1 | -1) => k.hand(i, { side, tone: HTONE, press: '#9C7FB2', shapes: { cup: CUP } });
    return [
      ...k.floor({ rx: 96 }),
      { name: 'pshadow', svg: pearlShadow(), on: 'pearlB', cell: 60, placed: true },
      ...hand(1, 1), ...sleeve(1), ...end(1),
      { name: 'pearl', svg: pearlArt(), on: 'pearlB', cell: 60, placed: true },
      foot(k, t.far), t.calf(t.far), t.leg(t.far), t.cuff(t.far), foot(k, t.near), t.calf(t.near), t.leg(t.near), t.cuff(t.near),
      ...hand(0, -1), ...sleeve(0), ...end(0),
      { name: 'shirt', svg: shirt(k, f), on: F.robe(0.25), deep: dS, morph: [k.breath()], cell: 8 },
      { name: 'cord', svg: cord(k), on: F.robe(0.25), deep: dS, cell: 12 },
      { name: 'belt', svg: belt(k), on: F.robe(0.25), deep: deepLathe(BELT, v), cell: 9 },
      { name: 'knot', svg: knot(k) || undefined, on: F.robe(0.25), deep: deepLathe(BELT, v), cell: 20 },
      HEAD,
    ];
  },
  head(f, v) {
    const shade = fill(shift(CAPL.outline(v, -48, -36), 2, 5), '#3A2E58', ' fill-opacity=".25"');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, shade), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'cap', svg: cap(v), deep: () => v.z([0, 0, 0]) + 26, on: 'head', cell: 12 },
    ];
  },
  play: {
    open: 0, loop: T.end + 0.6, base: { qx: 0, qy: 0 }, beats,
    faces: {
      proud: { xp: 'happy', gaze: [0.3, 0], act: { mouth: 'cheer' } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      push: { xp: 'happy', gaze: [-1, 0.7], act: { mouth: 'grit', lids: { l: [0.62, 0.3], r: [0.3, 0.62], arch: 0 } } },
      shoo: { xp: 'happy', gaze: [0.6, 0], act: { mouth: 'part' } },
    },
    mood: [[0, 'proud'], [T.hug - 0.2, 'bliss'], [T.shove - 0.2, 'push'], [T.push - 0.2, 'shoo'], [T.end, 'proud']],
    hands: [[[0, 'cup'], [T.push - 0.2, 'flat'], [T.push + 0.6, 'cup']], [[0, 'open'], [T.hug - 0.2, 'cup'], [T.push - 0.1, 'fist'], [T.end, 'open']]],
    own(q: Now) { const { P, C } = q; P.pearlB = mat(turned(0), [PC[0] + (C.qx ?? 0), PC[1] + (C.qy ?? 0), 0]); },
  },
  film: { bg: '86CFC6', at: [-40, 70], high: 560 },
};
void soft; void deepEgg;
