// The lion suit in the bold look (docs/costume-body.md, 9): a yellow suit with a cream belly, paws, a tail with a tuft; on the hood the
// lion's own face, round it a mane like a sun. Still only: the great lion, as tall and as wide as he can be.
import type { Cel, P2, Style, Tone } from '../../rig/cel';
import { Body3, type Grip } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, REST, SCARFED, type Face, type HeadAt, type HeadMake, type HeadPaint } from '../kit/celHead';
import { ball, between, fold, hull, lock, neck, only, paw, ribbon, Round, sleeve, through, tone, torso, trouser } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from '../world/pearldiver5Art';

const SKIN: Tone = { c: '#EDA87E', sh: '#C06C50', hi: '#FFD2AE', edge: '#8A4030', back: '#DE9270' };
const GOLD = tone('#FFB93A', '#DB7A26', '#FFE59A', '#8A3F1C', '#F0A238'), CREAM = tone('#FFF1D6', '#E2B690', '#FFFFFF', '#9A5A3C', '#F3D9B4'), RUST = tone('#C8362C', '#8C1C38', '#F47A54', '#560F2C', '#B02C38'), FLAME = tone('#FF7E2A', '#D2442A', '#FFBC70', '#7C1F1E', '#EE6A30'), WINE = tone('#7A2036', '#4A0F28', '#C85A70', '#2E0A1E');
/** The mane: so many locks a ring, from where to how far out, how thick. (Round the middle of the hood, in the head's own units.) */
const RINGS = [{ n: 15, from: 50, to: 118, half: 21, z: -26, tone: RUST, turn: 0.5 }, { n: 15, from: 46, to: 92, half: 17.5, z: -12, tone: FLAME, turn: 0 }];
function mane(h: CelHead, c: Cel) {
  RINGS.forEach((R, r) => {
    // (from below upwards, so each lies over the one under it like tiles)
    const order = Array.from({ length: R.n }, (_, i) => i).sort((a, b) => Math.cos(((a + R.turn) / R.n) * 2 * Math.PI) - Math.cos(((b + R.turn) / R.n) * 2 * Math.PI));
    for (const i of order) {
      const a = ((i + R.turn) / R.n) * 2 * Math.PI, long = 1 + 0.09 * Math.sin(i * 2.4 + r), at = (q: number, bend: number, z: number): P2 => { const l = a + bend; return h.worn([Math.sin(l) * q, -19 - Math.cos(l) * q * (1.02 + 0.1 * Math.cos(l)), z], -19); }, S = Math.sin(a) >= 0 ? 1 : -1, d = R.to * long - R.from;
      c.add(`mane${r}${i}`, lock([at(R.from, 0, R.z), at(R.from + d * 0.4, 0.05 * S, R.z), at(R.from + d * 0.75, 0.09 * S, R.z - 3), at(R.to * long, 0.2 * S, R.z - 8)], R.half, 0.34), { tone: R.tone, line: 1.1, shade: [5, 6], rim: 2.2, cast: [1, 3], dark: 0.24 });
    }
  });
}
/** The lion's face on the hood over his own: ears, brows, eyes, the muzzle over his brow with two teeth. */
function mask(h: CelHead, c: Cel) {
  const E = (at: [number, number, number], r: [number, number, number]) => h.lump({ at, r }), S: Style = { tone: GOLD, line: 1.1, shade: [4, 4], rim: 2, cast: [1, 3], dark: 0.24, lit: 'mask' }, two = [-1, 1] as const, at = (x: number, y: number, z: number) => h.worn([x, y, z], -60);
  for (const s of two) { const n = s < 0 ? 0 : 1; c.add(`lear${n}`, hull(24, [E([s * 41, -86, 2], [16, 16, 8])]), S).add(`learin${n}`, hull(18, [E([s * 40, -84, 8], [9, 9.5, 4])]), { tone: tone('#E0705A', '#A83A44', '#FFAE92', '#7A2030'), inner: true, line: 0.8, shade: [2.4, 3], rim: 0.8 }); }
  // (a tuft of the mane falls between them)
  for (const [k, [x, y, r]] of ([[-15, -83, 10], [15, -83, 10], [0, -80, 11]] as const).entries()) c.add(`fore${k}`, hull(26, [ball(...at(x * 0.7, -104, 12), r), ball(...at(x * 1.05, -96, 28), r * 0.86), ball(...at(x * 1.25, y, 40), 1.6)]), { ...S, tone: k < 2 ? RUST : FLAME, lit: undefined, shade: [4, 3] });
  for (const s of two) {
    const n = s < 0 ? 0 : 1; c.add(`leye${n}`, hull(20, [E([s * 25, -70, 41], [10, 9.5, 4])]), { tone: tone('#FFFDF4', '#DCCBE0', '#FFFFFF', '#4A1420'), inner: true, line: 1.3, shade: [2, 3], rim: 0 });
    const [x, y] = at(s * 22.5, -68, 45); c.add(`liris${n}`, hull(16, [ball(x, y, 5.2)]), only('#3A1A12')).add(`lglint${n}`, hull(10, [ball(x - 1.6, y - 1.8, 1.6)]), only('#FFFFFF'));
    c.add(`lbrow${n}`, ribbon(through([[...at(s * 9, -70, 50), 2.4], [...at(s * 22, -78, 46), 4.6], [...at(s * 38, -84, 34), 2]], 4), 2), { tone: RUST, line: 1, shade: [1.6, 2], rim: 1.4, inner: true, cast: [0.6, 2], dark: 0.3 });
  }
  for (const s of two) c.add(`fang${s < 0 ? 0 : 1}`, hull(14, [ball(...at(s * 15, -44, 52), 4), ball(...at(s * 15, -34, 53), 1)]), { tone: tone('#FFFFFF', '#D8CCE6', '#FFFFFF', '#7A4A58'), line: 1, shade: [1.4, 1.4], rim: 1, cast: [1, 2] });
  c.add('bridge', hull(24, [E([0, -78, 40], [12, 12, 8]), E([0, -62, 52], [14, 10, 8])]), S);
  c.add('muzzle1', hull(24, [E([12, -53, 51], [15, 11.5, 11])]), { ...S, tone: CREAM }).add('muzzle0', hull(24, [E([-12, -53, 51], [15, 11.5, 11])]), { ...S, tone: CREAM });
  c.add('lnose', hull(20, [E([-6, -66, 61], [5, 4.4, 4]), E([6, -66, 61], [5, 4.4, 4]), E([0, -60, 63], [4, 4, 4])]), { tone: WINE, line: 0.8, shade: [2, 2], rim: 1.4, cast: [0.6, 2] });
  for (const s of two) for (const [k, [x, y]] of ([[12, -54], [19, -57], [18, -50]] as const).entries()) { const [p, q] = at(s * x, y, 61 - x * 0.2); c.add(`dot${s < 0 ? 0 : 1}${k}`, hull(8, [ball(p, q, 1.2)]), only('#B5714A')); }
}
const MAKE: HeadMake = { ...SCARFED, back: [{ at: [0, -30, -7], r: [54, 58, 52] }, { at: [0, 10, -7], r: [54, 42, 48] }], wear: mask, behind: mane, lash: 0, brow: 1, nose: 1, mouth: 1, eye: 1 }, HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#7E3428' }, hair: tone('#4A2A24', '#251216', '#7E5040', '#1E0C12'), cloth: GOLD, rim: CREAM, lip: '#C0544A', mouth: '#5A1026' };

const base = Body3.base({ face: -16 }), { at, legs } = posing(base);
/** Fingers spread and bent: claws. */
const CLAWS: Grip = [0.34, 0.32, 0.34, 0.38, 1.25, 60, 16, 22];
/** As high and as wide as he goes: on his toes, his chest out, one paw up like a wave about to break, the other low behind him. */
export const GREAT = { feet: [[-40, 26, -40], [18, -6, 20]] as [[number, number, number], [number, number, number]], to: legs(at({ px: 12, py: -4, list: -7, side: -10, tip: 0, lean: -9, turn: -10 },
  { on: 'world', at: [-97, 18, 60], elbow: [-0.9, 0.8, -0.1], palm: [0.15, 0.35, 0.95], fingers: [-0.3, -1, 0.15], grip: CLAWS }, { on: 'world', at: [98, 88, 16], elbow: [0.5, 0.9, -0.5], palm: [-0.3, 0.1, 0.95], fingers: [1, -0.1, 0.3], grip: CLAWS }), { at: [-46, 176, 52], toes: [-0.62, -0.34, 0.7], sole: [-0.3, 0.9, 0.3] }) };
export const ROAR: Partial<Face> = { in0: -5, mid0: 2, out0: 7, in1: -5, mid1: 2, out1: 7, knit: 2, eye0: 1, eye1: 1, gx: -0.35, gy: -0.1, low: 0.4, mw: 19, mc: 3, mu: -1, ml: 19, jaw: 5, up: 1, lo: 0.5, tongue: 0.9, my: -1 };

export function drawLion(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>) {
  const b = new CelBody(P, SKIN, { hand: HAND, foot: FOOT }), E = b.egg.bind(b), belly = new Round(b, 'belly', [34, 27]);
  c.group('body', [INK, 3]);
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: GOLD, lit: 'fur', cuff: CREAM, inside: '#A85A3C', wide: 13, end: 11.4, cuffs: [22, 27] }), b.behind('arm', i)); b.lay(c, `hand${i}`, b.hand(i)); };
  // ---- his tail stands up behind him and bends over like a question mark
  const [x, y] = b.at('hips', [-6, 6, -18]), tail = through([[x, y, 6.4], [x - 44, y + 26, 6.2], [x - 92, y + 26, 5.8], [x - 122, y + 2, 5.4], [x - 122, y - 26, 5]], 7), [tx, ty] = tail[tail.length - 1];
  const tuft = (p: P2[]) => through(p.map(([p, q]) => [tx + p, ty + q]), 5) as P2[];
  c.add('tuft', between(tuft([[-1, 12], [-13, 1], [-20, -14], [-16, -30], [-3, -44], [15, -58]]), tuft([[1, 12], [12, 4], [18, -9], [16, -23], [11, -38], [15, -58]])), { tone: RUST, line: 1, shade: [5, 4], rim: 2.2 });
  fold(c, 'tuft1', [[tx - 9, ty - 6, 0.3], [tx - 9, ty - 20, 1.8], [tx, ty - 36, 0.3]], RUST.sh); fold(c, 'tuft2', [[tx + 6, ty - 3, 0.3], [tx + 5, ty - 14, 1.6], [tx + 7, ty - 27, 0.3]], RUST.sh);
  c.add('tail', ribbon(tail, 5), { tone: GOLD, line: 1, shade: [3.4, 3.6], rim: 1.8 });
  // ---- legs like a cat's, wide at the top, and paws
  c.add('seat', hull(22, [E('hips', [0, 4, 0], [32, 14, 24]), E('hips', [0, -5, 0], [31, 8, 24])]), { tone: GOLD, line: 1, shade: [6, 6], lit: 'fur' });
  const order = b.z('sn0', [0, 10, 0]) > b.z('sn1', [0, 10, 0]) ? ([1, 0] as const) : ([0, 1] as const);
  arm(1);
  for (const i of order) b.lay(c, `leg${i}`, [...paw(b, i, { tone: GOLD, sole: CREAM, toe: CREAM }), ...trouser(b, i, { tone: GOLD, lit: 'fur', thigh: 18.4, knee: 14, calf: 13.4, end: 11 })], b.behind('leg', i));
  neck(c, b, GOLD); torso(c, b, { tone: GOLD, lit: 'fur', wide: 1 });
  c.add('bib', hull(30, [E('ribs', [0, 6, 13], [19, 18, 14]), E('belly', [0, 4, 11], [21, 12, 16]), E('hips', [0, -3, 11], [14, 6, 13])]), { tone: CREAM, line: 0.8, shade: [6, 6], rim: 1.6, inner: true, lit: 'bib' });
  fold(c, 'side1', [[...belly.at(belly.mid + 70, -4), 0.3], [...belly.at(belly.mid + 54, 2), 1.8], [...belly.at(belly.mid + 46, 8), 0.3]], GOLD.sh);
  // (the paw he lifts comes before the mane)
  new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face }); arm(0);
}

export const still: Still = { bg: '#A8E0B4', base, pose: GREAT, head: { yaw: -14, roll: -8, nod: -6 }, face: ROAR, draw: drawLion };
