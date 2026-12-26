// The Malay kite flyer in the bold look (docs/costume-body.md, 9): green jacket with a standing collar and gold buttons, a short cloth of
// maroon and gold round his hips, a folded headcloth with its point. Still only: the kite has caught the wind and he holds against it.
import type { Cel, P2, Style, Tone } from '../../rig/cel';
import { Body3 } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, REST, SHAVEN, type Face, type HeadAt, type HeadPaint } from '../kit/celHead';
import { ball, fold, girdle, gown, hoop, hull, lock, neck, only, ribbon, Round, shoe, sleeve, through, tone, torso, trouser, Wound, type Coil } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from './pearldiver5Art';

const SKIN: Tone = { c: '#CF8F5C', sh: '#A05A38', hi: '#EDB884', edge: '#7A3A22', back: '#BC7448' };
const GREEN = tone('#17A06A', '#0B6650', '#66DDA0', '#0A4A40', '#168A66'), MAROON = tone('#A3214A', '#6A1240', '#DE5C7E', '#480E30', '#8C2350'), GOLD = tone('#FFC23C', '#D07F1E', '#FFEDA6', '#8A4A1E', '#EBA83A'), LEATHER = tone('#9A5330', '#5E2A28', '#DB9560', '#3A161C', '#7E4029');
const BAND: Coil = { w: 52, d: 50.5, y: -42, up: 11, half: 11.5, slant: -3 };
const PIVOT = -40, TILT = -4;

/** The headcloth: folded up before his brow to a point that leans to one side, a second fold behind it, the band round it all. */
function headcloth(h: CelHead, c: Cel) {
  const W = new Wound(c, h, PIVOT, TILT), at = (u: number, dy: number): P2 => W.at(BAND, u, dy / BAND.half), S: Style = { tone: MAROON, line: 1.1, shade: [7, 5], rim: 2.2, lit: 'cloth', cast: [1, 3], dark: 0.26 };
  const peak = (n: string, a: P2, b: P2, top: P2, r: number) => c.add(n, hull(26, [ball(...a, r), ball(...b, r), ball(...top, 1.6)]), S);
  peak('peak1', at(-0.3, -4), at(0.9, -2), at(0.74, -29), 9); peak('peak0', at(-0.92, -2), at(0.5, -2), at(-0.46, -44), 10);
  c.add('peakg', ribbon(through([[...at(0.3, -9), 1.5], [...at(-0.05, -22), 1.6], [...at(-0.4, -36), 0.9]], 4), 1), only(GOLD.c));
  W.roll('band', BAND, { tone: MAROON, shade: [5, 5], lit: 'cloth' }); for (const [k, v] of [-0.56, 0.56].entries()) W.stripe(`bandg${k}`, BAND, [-0.86, v], [0.9, v], 1.5, only(GOLD.c), 1);
  for (let k = 0; k < 8; k++) W.gem(`bandd${k}`, BAND, -0.72 + k * 0.22, 0, 4.6, GOLD.c);
}
/** Its two ends, knotted behind his head, in the wind. */
function ends(h: CelHead, c: Cel) {
  const [x, y] = new Wound(c, h, PIVOT, TILT).at(BAND, 0.96), S: Style = { tone: MAROON, line: 1, shade: [3, 3], rim: 1.6, lit: 'ends' };
  c.add('end1', lock([[x - 6, y + 2], [x + 14, y + 16], [x + 34, y + 20], [x + 52, y + 12]], 7.5), S); c.add('end0', lock([[x - 6, y - 2], [x + 16, y - 6], [x + 38, y - 1], [x + 58, y - 14]], 8.5), S);
}
const MAKE = { ...SHAVEN, wear: headcloth, behind: ends, edge: { y: -42, up: 10, half: 11 } }, HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#6E3020' }, hair: tone('#35211F', '#1B0F14', '#684438', '#150A0E'), lip: '#A5473F', mouth: '#4E0E22' };

const base = Body3.base({ face: -50 }), { at, legs } = posing(base);
/** Against the kite: from the heel he digs in before him to his head behind, one line; his hips hang back over the bent leg. */
export const HOLD = { feet: [[-50, -10, -62], [44, 8, -40]] as [[number, number, number], [number, number, number]], to: legs(at({ px: 28, py: 14, list: 6, side: 10, lean: -13, tip: 0, turn: 6 },
  { on: 'world', at: [-52, 56, 26], elbow: [0, 1, 0.1], palm: [0.15, 0.35, 0.92], fingers: [-0.8, -0.5, 0.2], grip: 'fist' }, { on: 'world', at: [-6, 82, 52], elbow: [0.6, 0.9, 0.1], palm: [0, 0.3, -0.95], fingers: [-0.85, -0.45, -0.1], grip: 'fist' }), { at: [-52, 204, 6], toes: [-0.84, -0.42, 0.34], sole: [-0.36, 0.9, 0.15] }) };
export const HELD: Partial<Face> = { in0: -3, mid0: 2, out0: 5, in1: -3, mid1: 3, out1: 7, knit: 1, eye0: 1.06, eye1: 1.08, gx: -0.85, gy: -0.85, low: 0.3, mw: 17, mc: 5, mu: 0, ml: 13, jaw: 3, up: 1, lo: 0.3, tongue: 0.7, mx: -1 };

export function drawMalay(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>, kite: P2) {
  const b = new CelBody(P, SKIN, { hand: HAND, foot: FOOT }), E = b.egg.bind(b), ribs = new Round(b, 'ribs', [38, 27]), belly = new Round(b, 'belly', [33, 27]), throat = new Round(b, 'ribs', [18, 16]), far = b.at('pa0', [0, 11, 8]), near = b.at('pa1', [0, 11, 8]);
  c.group('behind'); c.add('string', ribbon(through([[kite[0] + 14, kite[1] + 14, 1.1], [(kite[0] + far[0]) / 2 + 2, (kite[1] + far[1]) / 2 + 3, 1.2], [far[0], far[1], 1.3]], 6), 1), only(INK));
  c.group('body', [INK, 3]);
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: GREEN, lit: 'coat', cuff: GOLD, inside: '#0A4A40', wide: 12.4, end: 10.8, cuffs: [23, 26.6] }), b.behind('arm', i)); b.lay(c, `hand${i}`, b.hand(i)); };
  // ---- trousers, shoes, the cloth over them
  c.add('seat', hull(22, [E('hips', [0, 4, 0], [31, 12, 23]), E('hips', [0, -5, 0], [31, 8, 23])]), { tone: GREEN, line: 1, shade: [6, 6], lit: 'coat' });
  const order = b.z('sn0', [0, 10, 0]) > b.z('sn1', [0, 10, 0]) ? ([1, 0] as const) : ([0, 1] as const);
  for (const i of order) { b.lay(c, `leg${i}`, [...shoe(b, i, { tone: LEATHER, sole: GOLD, trim: GOLD.c, strap: MAROON }), ...trouser(b, i, { tone: GREEN, lit: 'coat', thigh: 17.5, knee: 15.6, calf: 14.6, end: 13.4 })], b.behind('leg', i)); hoop(c, `hemg${i}`, new Round(b, `sn${i}`, [13.7, 13.7]), 22, 1.5, GOLD.c); }
  arm(0);
  const h = b.at('hips', [0, 4, 0]), g = gown(c, b, 'wrap', belly, { tone: MAROON, lit: 'wrap', from: 3, hips: 35, hem: { x: h[0] - 6, y: h[1] + 28, half: 45, round: 8, waves: 0.8 } });
  g.fold('wrapf0', -0.5, 3.4); g.fold('wrapf1', 0.46, 4.4, 0.9); g.strip('wraph', 0, 7, { tone: GOLD, line: 0.8, shade: [2, 1.6], rim: 1 }); g.strip('wrapl', 10, 11.8, only(GOLD.c));
  for (let i = 0; i < 9; i++) for (const k of [0, 1]) { const u = -0.88 + i * 0.22 + k * 0.11; if (u > 0.92) continue; const [x, y] = g.at(u, 18 + k * 9), q = 0.3 + 0.7 * Math.cos((u * Math.PI) / 2); c.add(`star${i}${k}`, { p: Float64Array.from([x, y - 3.4, x + 1.5 * q, y - 1.7, x + 3 * q, y, x + 1.5 * q, y + 1.7, x, y + 3.4, x - 1.5 * q, y + 1.7, x - 3 * q, y, x - 1.5 * q, y - 1.7]) }, only(GOLD.c)); }
  // ---- his jacket: gold down its front, a standing collar
  neck(c, b, SKIN); torso(c, b, { tone: GREEN, lit: 'coat', wide: 0.97 });
  girdle(c, 'waist', belly, 6, 5.4, { tone: MAROON, lit: 'wrap' }); hoop(c, 'waistg', new Round(b, 'belly', [33.6, 27.6]), 6, 1.1, GOLD.c);
  c.add('placket', ribbon(through([[...ribs.at(0, -20, 1), 4.6], [...ribs.at(0, -6, 1), 4.8], [...ribs.at(0, 8, 1), 4.4]], 4), 2), { tone: GOLD, line: 0.9, shade: [1.6, 1.4], rim: 1, cast: [1, 2], inner: true });
  for (const [k, y] of [-13, -3.5, 6].entries()) { const [x, z] = ribs.at(0, y, 2.4), q = ribs.seen(0); c.add(`button${k}`, hull(14, [{ x, y: z, a: [2.9 * q + 0.4, 0, 0, 0, 2.9, 0] }]), { tone: MAROON, line: 0.6, shade: [1, 1], rim: 0.8, inner: true }); }
  girdle(c, 'collar', throat, -25, 5.4, { tone: GREEN, lit: undefined, shade: [3, 2.4] }); girdle(c, 'collarg', new Round(b, 'ribs', [18.4, 16.4]), -29.2, 1.7, { tone: GOLD, line: 0.7, shade: [1, 0.8], rim: 0.6, cast: undefined, inner: true });
  fold(c, 'pull0', [[...ribs.at(-30, -6), 0.3], [...ribs.at(-14, 6), 1.8], [...belly.at(-20, 0), 0.4]], GREEN.sh); fold(c, 'pull1', [[...ribs.at(48, -2), 0.3], [...ribs.at(34, 9), 2], [...belly.at(26, 1), 0.4]], GREEN.sh);
  // ---- the string runs on from one fist to the other
  const out = b.at('pa0', [2, 9, -9]); c.add('string1', ribbon([[...out, 1.4], [(out[0] + near[0]) / 2, (out[1] + near[1]) / 2 + 1, 1.5], [...near, 1.4]], 1), only(INK));
  arm(1); new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face });
}

/** His kite, far up: two wings like leaves, a crescent under them, a long tail between. */
export function moonKite(c: Cel, [x, y]: P2, k: number, turn: number) {
  const C = Math.cos(turn), S = Math.sin(turn), at = (p: number, q: number): P2 => [x + (p * C - q * S) * k, y + (p * S + q * C) * k], line = (p: [number, number][], half: number, m = 0.5) => lock(p.map(([a, q]) => at(a, q)), half * k, m);
  c.group('front', [INK, 3]);
  const S1: Style = { tone: tone('#FF7A3C', '#C8452A', '#FFB98A', '#7A2418'), line: 1, shade: [4 * k, 4 * k], rim: 1.6 }, S2: Style = { ...S1, tone: GOLD }, W = tone('#FFF6E6', '#DCC4D8', '#FFFFFF', '#7A4A78');
  c.add('kmoon', ribbon(through([[-30, 26, 1], [-23, 44, 6], [0, 53, 8.6], [23, 44, 6], [30, 26, 1]].map(([a, q, r]) => [...at(a, q), r * k]), 6), 1), S2);
  for (const s of [-1, 1]) { const n = s < 0 ? 0 : 1; c.add(`kwing${n}`, line([[0, -4], [s * 24, -13], [s * 44, -8], [s * 62, 5]], 15.5, 0.45), S1).add(`kvein${n}`, line([[s * 6, -5], [s * 26, -9], [s * 42, -4]], 3.6, 0.4), { ...S2, line: 0.7, shade: [1, 1], rim: 0.6, inner: true }); }
  c.add('kbody', line([[0, -30], [0, -8], [0, 14], [0, 46]], 8.4, 0.4), { ...S1, tone: W }); const [hx, hy] = at(0, -8); c.add('kstar', { p: Float64Array.from([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => { const r = (i % 2 ? 2.4 : 5.6) * k, a = (i * Math.PI) / 4 + turn; return [hx + Math.sin(a) * r, hy - Math.cos(a) * r]; })) }, only(MAROON.c));
}

const KITE: P2 = [-128, -74];
export const still: Still = { bg: '#A9C8FF', base, pose: HOLD, head: { yaw: -34, roll: 7, nod: -13 }, face: HELD, draw: (c, ...him) => { drawMalay(c, ...him, KITE); moonKite(c, KITE, 0.72, -0.62); } };
