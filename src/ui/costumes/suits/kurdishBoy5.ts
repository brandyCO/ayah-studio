// The Kurdish boy in the bold look (docs/costume-body.md, 9): his father's turban, far too large for him, a cream vest, a red sash with
// flowers, wide blue trousers. Still only: it slides down over him on one side, and he keeps it and himself up on one leg.
import type { Cel, P2, Style, Tone } from '../../rig/cel';
import { Body3 } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, CHILD, REST, type Face, type HeadAt, type HeadPaint } from '../kit/celHead';
import { between, flower, fold, girdle, hoop, hull, neck, only, panel, ribbon, Round, shoe, sleeve, through, tone, torso, trouser, Wound, type Coil } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from '../world/pearldiver5Art';

const SKIN: Tone = { c: '#E3A46E', sh: '#BE744A', hi: '#FBCB9A', edge: '#8A4425', back: '#D48A5A' };
const BLUE = tone('#2F6FE0', '#2143A6', '#7DB1FF', '#1B3590', '#3E5FD0'), RED = tone('#E23A32', '#A31C34', '#FF8A74', '#74122C', '#C8323C'), CREAM = tone('#FBE6BE', '#DDB07C', '#FFF8E4', '#9A6540', '#EBCB9C'), WHITE = tone('#FFFFFF', '#CFC8EC', '#FFFFFF', '#6B5FA0', '#E9E2F6'), LINEN = tone('#FFFDF6', '#C6BCE8', '#FFFFFF', '#5B4C8F', '#E2DAF6'), GOLD = tone('#FFC23C', '#D07F1E', '#FFEDA6', '#8A4A1E'), SUN = tone('#FFCB45', '#E08E22', '#FFEEAE', '#9A5418'), NAVY = '#22337E';
/** The turban from below: three fat turns of cloth that cross each other, and the end of it on top. */
const ROLLS: Coil[] = [{ w: 53, d: 51, y: -45, up: 10, half: 16.5, slant: 5 }, { w: 58, d: 56, y: -68, up: 8, half: 18, slant: -9 }, { w: 49, d: 48, y: -93, up: 7, half: 17, slant: 8 }, { w: 24, d: 24, y: -114, up: 3, half: 11, slant: -5 }];
/** How far it has slid: tilted about his brow. */
export const SLID = -15;
function turban(h: CelHead, c: Cel) {
  const W = new Wound(c, h, -30, SLID), S: Style = { tone: LINEN, lit: 'turban', shade: [3, 8], rim: 2.6 };
  ROLLS.forEach((E, i) => {
    W.roll(`wound${i}`, E, S); const line = (n: string, v: number, r: number) => W.stripe(n, E, [-0.8, v], [0.8, v], r, only(NAVY), 1);
    // (the one above covers its upper part)
    if (i % 2) { if (i < 3) line(`lineA${i}`, 0.22, 1.3); line(`lineB${i}`, 0.5, 2.8); } else for (let k = 0; k < 7; k++) W.gem(`gem${i}${k}`, E, -0.78 + k * 0.26, i ? 0.2 : 0.26, 7.4, NAVY);
  });
}
/** Its loose end behind him, with a fringe. */
function loose(h: CelHead, c: Cel) {
  const [x, y] = new Wound(c, h, -30, SLID).at(ROLLS[0], 0.92), L = through([[-6, -4, 9], [14, 10, 11], [27, 34, 12], [40, 58, 13]].map(([p, q, r]) => [x + p, y + q, r]), 5), side = (k: number) => L.map((p, i): P2 => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - ((b[1] - a[1]) / l) * p[2] * k, p[1] + ((b[0] - a[0]) / l) * p[2] * k]; }), n = L.length - 1, A = side(-1), B = side(1);
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, p: P2 = [A[n][0] + (B[n][0] - A[n][0]) * u, A[n][1] + (B[n][1] - A[n][1]) * u]; c.add(`fringe${i}`, ribbon([[p[0] - 1, p[1] - 3, 2], [p[0] + 1.6, p[1] + 5, 2.2], [p[0] + 3.4, p[1] + 10, 1.5]], 2), { tone: tone(NAVY, '#141E52', '#4A60B8', '#0E1540'), line: 0.6, shade: [0.8, 0.8], rim: 0.5 }); }
  c.add('loose', between(B, A), { tone: LINEN, line: 1.1, shade: [5, 5], rim: 1.8 }); for (const [k, v, r] of [[0, -0.66, 1.1], [1, 0.66, 1.1]] as const) c.add(`loosel${k}`, ribbon(side(v).map(([p, q]) => [p, q, r])), only(NAVY));
  for (let i = 0; i < 4; i++) { const p = L[2 + i * 4]; c.add(`looseg${i}`, { p: Float64Array.from([p[0], p[1] - 5, p[0] + 2, p[1] - 2.5, p[0] + 4, p[1], p[0] + 2, p[1] + 2.5, p[0], p[1] + 5, p[0] - 2, p[1] + 2.5, p[0] - 4, p[1], p[0] - 2, p[1] - 2.5]) }, only(NAVY)); }
}
const MAKE = { ...CHILD, wear: turban, behind: loose, edge: { y: -44, up: 9, half: 14 } }, HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#7E3A24' }, hair: tone('#4A2E28', '#251518', '#7E5746', '#1E1014'), lip: '#B85046', mouth: '#5A1026' };

const base = Body3.base({ face: 12 }), { at, legs } = posing(base);
/** On one leg, all of him bent away from where it goes; his arms far out like on a rope. */
export const WOBBLE = { feet: [[4, 6, -12], [44, -10, 40]] as [[number, number, number], [number, number, number]], to: legs(at({ px: 14, py: 6, face: 14, list: -11, side: -15, tip: 2, lean: -6, turn: -4, kn0: -4 },
  { on: 'world', at: [-86, 92, 6], elbow: [-0.2, -1, -0.4], palm: [-0.1, 0.9, 0.5], fingers: [-1, 0.3, 0.1], grip: 'open' }, { on: 'world', at: [112, 62, 14], elbow: [0.1, 1, -0.3], palm: [-0.2, 0.7, 0.7], fingers: [1, -0.4, 0.1], grip: 'open' }), undefined, { at: [86, 150, 22], toes: [0.86, -0.3, 0.4], sole: [0.3, 0.9, 0.2] }) };
export const YIKES: Partial<Face> = { in0: 6, mid0: 7, out0: 2, in1: 6, mid1: 9, out1: 5, eye0: 1.08, eye1: 1.14, ir: 0.9, gx: -0.5, gy: -0.95, mw: 15, mc: 1.5, mu: 0, ml: 8, ms: 0.6, up: 1, lo: 0.9, gaps: 0.6, jaw: 2, my: 1 };

export function drawKurdishBoy(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>) {
  const b = new CelBody(P, SKIN, { hand: HAND, foot: FOOT }), ribs = new Round(b, 'ribs', [38, 27]), throat = new Round(b, 'ribs', [29, 21]), belly = new Round(b, 'belly', [31, 25]), E = b.egg.bind(b);
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: BLUE, lit: 'coat', cuff: WHITE, inside: '#1B3590', wide: 12.4, end: 11, cuffs: [22, 28] }), b.behind('arm', i)); hoop(c, `cuffr${i}`, new Round(b, `fa${i}`, [12.2, 12.2]), 25.4, 1.7, RED.c); b.lay(c, `hand${i}`, b.hand(i)); };
  c.group('body', [INK, 3]);
  // ---- wide trousers that hang full over striped ends, white shoes
  c.add('seat', hull(22, [E('hips', [0, 4, 0], [32, 13, 24]), E('hips', [0, -5, 0], [31, 8, 24])]), { tone: BLUE, line: 1, shade: [6, 6], lit: 'coat' });
  const order = b.z('sn0', [0, 10, 0]) > b.z('sn1', [0, 10, 0]) ? ([1, 0] as const) : ([0, 1] as const);
  for (const i of order) { b.lay(c, `leg${i}`, [...shoe(b, i, { tone: WHITE, sole: RED }), ...trouser(b, i, { tone: BLUE, lit: 'coat', thigh: 18.5, knee: 18, calf: 17.5, end: 11.5, cuff: WHITE, at: 22.5 })], b.behind('leg', i)); hoop(c, `rollr${i}`, new Round(b, `sn${i}`, [12.3, 12.3]), 23.6, 1.7, RED.c); }
  arm(0); neck(c, b, SKIN); torso(c, b, { tone: BLUE, lit: 'coat', wide: 0.97 });
  // ---- his shirt with its collar, the vest over it, the sash round him
  panel(c, 'shirt', [[ribs, -19, -20, 20], [ribs, -4, -25, 25], [ribs, 10, -27, 27], [belly, 4, -33, 33]], { tone: WHITE, shade: [5, 4], rim: 1, line: 0.8 });
  c.add('placket', ribbon(through([[...ribs.at(0, -14, 1.6), 0.8], [...ribs.at(0, 2, 1.6), 0.9], [...ribs.at(0, 15, 1.6), 0.6]], 3)), only(WHITE.edge, 0.8)); for (const [k, y] of [-7, 3].entries()) { const [x, z] = ribs.at(4, y, 1.8); c.add(`button${k}`, hull(10, [{ x, y: z, a: [1.9, 0, 0, 0, 1.9, 0] }]), only(RED.c)); }
  for (const s of [-1, 1] as const) {
    const n = s < 0 ? 0 : 1, rows: [Round, number, number, number][] = [[throat, -23, s * 74, s * 14], [ribs, -14, s * 100, s * 15], [ribs, 0, s * 100, s * 19], [ribs, 13, s * 100, s * 24], [belly, 3, s * 100, s * 36]]; panel(c, `vest${n}`, rows, { tone: CREAM, shade: [8, 6], lit: 'vest', cast: [1, 3], dark: 0.24 }, 2);
    const edge = (id: string, more: number, w: number, col: Style) => c.add(id, ribbon(through(rows.slice(1).map(([R, y, , q]) => [...R.at(q + s * more, y, 2.2), w * R.seen(q) ** 0.4]), 4)), col); edge(`vestr${n}`, 3, 2.4, { tone: RED, line: 0.6, shade: [0.8, 0.8], rim: 0.5, inner: true });
    const p = [[-22, 6], [-13, 24], [-19, 34]].map(([y, q]) => ribs.at(s * q, y, 3)), o = ribs.at(s * 3, -14, 3); c.add(`collar${n}`, hull(14, [p[0], p[1], p[2], o].map(([x, y]) => ({ x, y, a: [1.4, 0, 0, 0, 1.4, 0] }))), { tone: WHITE, line: 0.9, shade: [2, 2], rim: 1, cast: [0.6, 2], inner: true });
  }
  girdle(c, 'sash', belly, 6, 9.5, { tone: RED, shade: [6, 5] }); for (const [k, v] of [-0.34, 0.3].entries()) fold(c, `sashf${k}`, [-70, -20, 30, 70].map((q, j) => [...belly.at(belly.mid + q, 6 + v * 11 + (j % 2 ? 1.6 : -1.2), 1), j % 3 ? 1.1 : 0.2] as [number, number, number]), RED.sh);
  flower(c, 'sash0', belly.at(-26, 6, 2), 7.6, { petal: SUN, heart: '#C4401E', turn: 0.3, flat: 0.86 }); flower(c, 'sash1', belly.at(14, 6.5, 2), 8.2, { petal: WHITE, heart: GOLD.c, turn: 0.8 }); flower(c, 'sash2', belly.at(54, 6, 2), 7, { petal: SUN, heart: '#C4401E', turn: 1.4, flat: 0.6 });
  arm(1); new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face });
}

export const still: Still = { bg: '#FFD884', base, small: 0.82, pose: WOBBLE, head: { yaw: 10, roll: -9, nod: 0 }, face: YIKES, draw: drawKurdishBoy };
