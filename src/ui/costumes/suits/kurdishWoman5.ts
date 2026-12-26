// The Kurdish woman in the bold look (docs/costume-body.md, 9): raspberry gown to the ankles, blue vest with gold, a white scarf under a
// rolled headdress of flowers, the long tips of her sleeves loose in the wind. Still only: the wind has taken a flower off her head.
import { type Cel, type P2, type Style, type Tone } from '../../rig/cel';
import { Body3 } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, REST, SCARFED, type Face, type HeadAt, type HeadPaint } from '../kit/celHead';
import { between, fold, flower, girdle, gown, hull, neck, only, panel, ribbon, Round, shoe, sleeve, through, tone, torso, Wound, type Coil } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from '../world/pearldiver5Art';

const SKIN: Tone = { c: '#DE9C66', sh: '#B4673F', hi: '#F8C592', edge: '#8A4425', back: '#CC8050' };
const ROSE = tone('#E8306E', '#A81758', '#FF8FAE', '#7A1048', '#D03A78'), BLUE = tone('#2B52C8', '#1D3290', '#7C9FFF', '#152463', '#3A55BE'), GOLD = tone('#FFC23C', '#D07F1E', '#FFEDA6', '#8A4A1E', '#EBA83A'), WHITE = tone('#FFFFFF', '#CFC8EC', '#FFFFFF', '#6B5FA0', '#E9E2F6'), SCARF = tone('#FBF6FA', '#C3B6E0', '#FFFFFF', '#5B4C8F', '#E2D8F2'), PETAL = tone('#FFF9F2', '#DCC6DC', '#FFFFFF', '#8E5A86'), SUN = tone('#FFCB45', '#E08E22', '#FFEEAE', '#9A5418'), LEAF = tone('#1FA98C', '#12705F', '#7FE3C6', '#0C4C42');
const ROLL: Coil = { w: 52, d: 50, y: -44, up: 12, half: 12.5, slant: -4 };

/** What she wears on her head: a roll of blue wound with gold, flowers before it, gold drops along its edge. */
function headdress(h: CelHead, c: Cel) {
  const W = new Wound(c, h, -42, -3);
  for (let i = 0; i < 11; i++) { const u = -0.9 + i * 0.18, [x, y] = W.at(ROLL, u, 0.95), k = Math.cos((u * Math.PI) / 2) ** 0.3; c.add(`drop${i}`, hull(14, [{ x, y, a: [1.5, 0, 0, 0, 1.5, 0] }, { x, y: y + 7, a: [3.3 * k, 0, 0, 0, 3.6, 0] }]), { tone: GOLD, line: 0.8, shade: [1.2, 1.4], rim: 0.8, cast: [1, 2], dark: 0.24 }); }
  W.roll('roll', ROLL, { tone: BLUE }); for (let i = 0; i < 6; i++) { const u = -0.82 + i * 0.33; W.stripe(`twine${i}`, ROLL, [u - 0.09, 0.94], [u + 0.09, -0.94], 4.4, { tone: GOLD, line: 0.7, shade: [1.4, 1.6], rim: 0.9, inner: true }); }
}
function blossoms(h: CelHead, c: Cel) {
  const W = new Wound(c, h, -42, -3), at = (u: number, dy: number): P2 => W.at(ROLL, u, dy / ROLL.half), leaf = (n: string, a: P2, b: P2) => c.add(n, hull(14, [{ x: a[0], y: a[1], a: [3, 0, 0, 0, 3, 0] }, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, a: [4.6, 0, 0, 0, 4.6, 0] }, { x: b[0], y: b[1], a: [0.6, 0, 0, 0, 0.6, 0] }]), { tone: LEAF, line: 0.9, shade: [2, 2], rim: 1.1 });
  leaf('leafa', at(-0.3, -6), at(-0.5, -28)); leaf('leafb', at(0.42, -6), at(0.62, -25)); leaf('leafc', at(0.06, -10), at(0.12, -31));
  flower(c, 'bloom1', at(0.36, -4), 12.5, { petal: SUN, heart: '#C4401E', turn: 0.5, inner: false }); flower(c, 'bloom2', at(-0.36, -3), 11.5, { petal: SUN, heart: '#C4401E', turn: 0.1, inner: false }); flower(c, 'bloom0', at(0.01, -5), 16.5, { petal: PETAL, heart: '#FFB52E', turn: 0.25, inner: false });
}
const MAKE = { ...SCARFED, wear: headdress, over: blossoms }, HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#7E3A24' }, hair: tone('#4A2E28', '#251518', '#7E5746', '#1E1014'), cloth: SCARF, rim: WHITE, lip: '#B85046', mouth: '#5A1026' };

const base = Body3.base({ face: -36 }), { at } = posing(base);
/** Up on her toes after it: everything goes one way, from the toes of the foot behind to her fingers. */
export const CATCH = { feet: [[-12, 8, -56], [34, -14, -24]] as [[number, number, number], [number, number, number]], to: at({ px: -14, py: 1, list: 5, tip: 6, lean: 2, side: -15, turn: -10 },
  { on: 'world', at: [-116, 14, 22], elbow: [-0.3, 1, 0.3], palm: [0.2, -0.5, 0.85], fingers: [-0.9, -0.7, 0.1], grip: 'open' }, { on: 'world', at: [66, 104, -6], elbow: [0.5, 1, -0.4], palm: [-0.1, 0.75, 0.65], fingers: [1, -0.25, 0.1], grip: 'open' }) };
export const GLAD: Partial<Face> = { in0: 2.5, mid0: 2, out0: -2, in1: 2.5, mid1: 2, out1: -2, eye0: 1.06, eye1: 1.06, gx: -0.85, gy: -0.85, low: 0.35, mw: 15, mc: 5, mu: 0, ml: 13, jaw: 3, up: 1, tongue: 0.8 };

export function drawKurdishWoman(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>, wind = 1) {
  const b = new CelBody(P, SKIN, { hand: HAND, foot: FOOT }), ribs = new Round(b, 'ribs', [39.5, 27.5]), belly = new Round(b, 'belly', [34, 27.5]), a0 = b.at('ft0', [0, 15, 0]), a1 = b.at('ft1', [0, 15, 0]);
  const tip = (i: 0 | 1) => { // (the end of her sleeve, much longer than her arm: it streams after her hand; the other one is tied up, out of her way)
    const [x, y] = b.at(`fa${i}`, [0, 24, 0]), L = through(([[-4, 1, 8], [10, 20, 10], [36, 34, 11.5], [66, 24, 12], [92, 8, 9.5], [116, 12, 3]] as const).map(([p, q, r]) => [x + p * wind, y + q, r]), 5), up = L.map(([p, q, r]) => [p, q - r] as P2), low = L.map(([p, q, r], k) => [p + (k / (L.length - 1)) ** 2 * 5, q + r] as P2), inn = L.map(([p, q, r]) => [p, q + r * 0.45] as P2);
    c.add(`tip${i}`, between(up, low), { tone: ROSE, line: 1, shade: [4, 5], rim: 1.8 }).add(`tipb${i}`, between(inn, low), { tone: BLUE, line: 0.8, shade: [2, 2], rim: 1, inner: true }).add(`tipg${i}`, ribbon(inn.map(([p, q]) => [p, q, 1.5])), only(GOLD.c));
    const [fx, fy] = L[Math.round(L.length * 0.78)]; flower(c, `tipf${i}`, [fx, fy - 2.4], 6.4, { petal: i ? PETAL : SUN, heart: i ? '#FFB52E' : '#C4401E', turn: 0.4 });
  };
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: ROSE, lit: 'gown', cuff: GOLD, inside: '#7A1048', wide: 12, end: 10.6, cuffs: [23.5, 27] }), b.behind('arm', i)); b.lay(c, `hand${i}`, b.hand(i)); };
  c.group('body', [INK, 3]); tip(1); arm(0);
  // ---- her shoes, and the gown over them
  for (const i of [1, 0] as const) b.lay(c, `shoe${i}`, shoe(b, i, { tone: WHITE, sole: BLUE }));
  const g = gown(c, b, 'gown', belly, { tone: ROSE, lit: 'gown', from: 3, hips: 38, hem: { x: (a0[0] + a1[0]) / 2 + 7 * wind, y: Math.max(a0[1], a1[1]) - 21, half: 60, round: 11, kick: 20 * wind, waves: 2.2 } });
  g.fold('fold0', -0.62, 4.6); g.fold('fold1', -0.12, 3.6, 0.7); g.fold('fold2', 0.3, 4.8, 0.9); g.fold('fold3', 0.72, 5.2);
  g.strip('hem', 0, 15, { tone: BLUE, inner: true }); g.strip('hemg', 14.4, 17.6, { tone: GOLD, line: 0.6, inner: true, shade: [1, 1], rim: 0.5 }); g.strip('heml', -0.4, 2.6, { tone: GOLD, line: 0.6, inner: true, shade: [1, 1], rim: 0.5 });
  for (let i = 0; i < 9; i++) { const u = -0.86 + i * 0.215, [x, y] = g.at(u, 8.4), k = 0.35 + 0.65 * Math.cos((u * Math.PI) / 2); c.add(`gem${i}`, { p: Float64Array.from([x, y - 3.6, x + 1.6 * k, y - 1.8, x + 3.2 * k, y, x + 1.6 * k, y + 1.8, x, y + 3.6, x - 1.6 * k, y + 1.8, x - 3.2 * k, y, x - 1.6 * k, y - 1.8]) }, only(i % 2 ? '#FFFFFF' : GOLD.c)); }
  ([[-0.66, 27, 8.6, 1], [-0.27, 30, 10.4, 0], [0.14, 27, 9, 1], [0.5, 31, 10, 0], [0.8, 27, 7.4, 1]] as const).forEach(([u, up, r, k], i) => flower(c, `sewn${i}`, g.at(u, up), r, { petal: k ? SUN : PETAL, heart: k ? '#C4401E' : '#FFB52E', turn: i * 0.7, flat: 0.45 + 0.55 * Math.cos((u * Math.PI) / 2) }));
  // ---- her vest over the gown's top, the belt with its clasp
  neck(c, b, SKIN); torso(c, b, { tone: ROSE, lit: 'gown', wide: 0.97 });
  const V: Style = { tone: BLUE, line: 1, shade: [8, 6], rim: 2.2, lit: 'vest', cast: [1, 3], dark: 0.24 };
  const half = (s: 1 | -1) => { const n = s < 0 ? 0 : 1, rows: [Round, number, number, number][] = [[ribs, -16, s * 100, s * 24], [ribs, 0, s * 100, s * 21], [ribs, 14, s * 100, s * 23], [belly, 4, s * 100, s * 34]]; panel(c, `vest${n}`, rows, V); c.add(`vestg${n}`, ribbon(through(rows.map(([R, y, , q]) => [...R.at(q, y, 1.6), 2 * R.seen(q) ** 0.4]), 4)), { tone: GOLD, line: 0.6, shade: [0.8, 1], rim: 0.5, inner: true }); [-2, 9].forEach((y, k) => { const [x, z] = ribs.at(s * 32, y, 1.6), q = ribs.seen(s * 32); c.add(`stud${n}${k}`, hull(12, [{ x, y: z, a: [2.5 * q, 0, 0, 0, 2.5, 0] }]), only(GOLD.hi)); }); };
  half(1); half(-1);
  girdle(c, 'belt', belly, 6, 5.6, { tone: GOLD, lit: undefined }); { const [x, y] = belly.at(0, 6, 3), q = belly.seen(0); c.add('clasp', hull(20, [{ x, y, a: [8 * q, 0, 0, 0, 7.4, 0] }]), { tone: GOLD, line: 1, shade: [2, 2], rim: 1.3, cast: [1, 2] }).add('ruby', hull(14, [{ x, y, a: [4.2 * q, 0, 0, 0, 3.9, 0] }]), { tone: tone('#E8304A', '#A01038', '#FF9AA8', '#6A0E2C'), line: 0.7, shade: [1.4, 1.4], rim: 0.8, inner: true }); }
  fold(c, 'pull', [[...ribs.at(-14, 4), 0.3], [...belly.at(-10, -6), 1.8], [...belly.at(-6, 1), 0.3]], ROSE.sh); fold(c, 'pulr', [[...ribs.at(12, 8), 0.3], [...belly.at(10, -5), 1.6], [...belly.at(8, 1), 0.3]], ROSE.sh);
  // ---- the scarf lies round her neck and over her shoulders, one end back in the wind
  const E = b.egg.bind(b); c.add('drape', hull(30, [E('ribs', [0, -27, 0], [24, 8, 21]), E('ribs', [0, -12, 1], [34, 8, 26]), E('ribs', [0, -2, 8], [19, 6, 22])]), { tone: SCARF, line: 1, shade: [6, 5], rim: 2, cast: [1, 4], lit: 'scarf' });
  fold(c, 'drapef', [[...b.at('ribs', [-24, -18, 18]), 0.3], [...b.at('ribs', [-6, -7, 27]), 1.7], [...b.at('ribs', [16, -10, 25]), 0.3]], SCARF.sh); fold(c, 'drapeg', [[...b.at('ribs', [-14, -20, 22]), 0.3], [...b.at('ribs', [4, -14, 27]), 1.4], [...b.at('ribs', [20, -18, 22]), 0.3]], SCARF.sh);
  arm(1); new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face });
}
/** The flower that got away, its petals turned by the wind, and the way it came. */
export function looseFlower(c: Cel, [x, y]: P2) { c.group('front', [INK, 3]); flower(c, 'loose', [x, y], 15, { petal: PETAL, heart: '#FFB52E', turn: 0.3, flat: 0.82, tilt: -24, inner: false }); }

export const still: Still = { bg: '#D8C8FF', base, small: 0.94, pose: CATCH, head: { yaw: -24, roll: -8, nod: -12 }, face: GLAD, draw: (c, ...him) => { drawKurdishWoman(c, ...him); looseFlower(c, [-152, -46]); } };
