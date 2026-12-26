// The oryx suit in the bold look (docs/costume-body.md, 9): white, with the animal's chocolate where it has it: the mask over the eyes
// and down the nose, long gloves, the bands round the legs, the hooves. Two straight horns as long as he is tall, a terracotta scarf.
// Still only: the gentleman, chin up, showing off his horns with one open hand while their weight tips him onto one leg.
import type { Cel, P2, Style, Tone } from '../../rig/cel';
import { Body3 } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, REST, SCARFED, type Face, type HeadAt, type HeadMake, type HeadPaint } from '../kit/celHead';
import { ball, between, fold, hoop, hull, neck, only, paw, ribbon, Round, sleeve, through, tone, torso, trouser } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from '../world/pearldiver5Art';

const SKIN: Tone = { c: '#C98A62', sh: '#9A5A3E', hi: '#EDB48E', edge: '#6A3424', back: '#B87A56' };
const WHITE = tone('#FFFAF2', '#D9C9D8', '#FFFFFF', '#7A5A66', '#F1E6EC'), CHOC = tone('#5A3428', '#331A16', '#8E5A44', '#1E0C0C', '#4A2A22');
const CLAY = tone('#E0784A', '#A8432E', '#FFAE82', '#6A1F1A', '#CC6A40'), HORN = tone('#4A3A36', '#241A1A', '#8A7670', '#140C0C');
/** The animal's face on the hood: long ears out to the side, the chocolate mask, a white muzzle; the two horns up out of the crown. */
function mask(h: CelHead, c: Cel) {
  const E = (at: [number, number, number], r: [number, number, number]) => h.lump({ at, r }), at = (x: number, y: number, z: number) => h.worn([x, y, z], -60), two = [-1, 1] as const;
  const S: Style = { tone: WHITE, line: 1.1, shade: [4, 4], rim: 2, cast: [1, 3], dark: 0.24, lit: 'mask' };
  for (const s of two) {
    const n = s < 0 ? 0 : 1;
    // (an ear lies out to the side, long and narrow, pink inside)
    c.add(`oear${n}`, hull(24, [E([s * 52, -78, 0], [10, 8, 6]), E([s * 78, -88, -4], [11, 6, 5]), E([s * 96, -92, -8], [3, 2.4, 2])]), S)
      .add(`oearin${n}`, hull(18, [E([s * 64, -82, 4], [7, 3.4, 2]), E([s * 86, -89, 0], [5, 2.2, 1.5])]), { tone: tone('#E9A0A0', '#B86870', '#FFD0C8', '#7A3040'), inner: true, line: 0.7, shade: [1.6, 2], rim: 0.6 });
  }
  // the mask: a band over the eyes, joined down the nose to the muzzle's top
  c.add('omask', hull(28, [E([-24, -72, 40], [15, 9, 6]), E([24, -72, 40], [15, 9, 6]), E([0, -76, 46], [8, 9, 6]), E([0, -60, 54], [7, 6, 6])]), { tone: CHOC, line: 1, shade: [3, 3], rim: 1.6, cast: [0.8, 2.4], dark: 0.24 });
  for (const s of two) {
    const n = s < 0 ? 0 : 1; c.add(`oeye${n}`, hull(20, [E([s * 24, -72, 44], [7.5, 7, 3])]), { tone: tone('#FFFDF4', '#DCCBE0', '#FFFFFF', '#1E0C0C'), inner: true, line: 1.2, shade: [1.6, 2], rim: 0 });
    const [x, y] = at(s * 22.5, -71, 47); c.add(`oiris${n}`, hull(16, [ball(x, y, 4.2)]), only('#2A140E')).add(`oglint${n}`, hull(10, [ball(x - 1.4, y - 1.6, 1.4)]), only('#FFFFFF'));
  }
  c.add('omuz', hull(24, [E([-9, -52, 52], [12, 9.5, 10]), E([9, -52, 52], [12, 9.5, 10])]), S);
  c.add('onose', hull(20, [E([-5, -58, 61], [3.6, 3, 3]), E([5, -58, 61], [3.6, 3, 3])]), { tone: CHOC, line: 0.7, shade: [1.4, 1.4], rim: 1 });
}
/** Two horns straight up and a little back, ringed at the root, sharp at the tip. */
function horns(h: CelHead, c: Cel) {
  for (const s of [-1, 1] as const) {
    const n = s < 0 ? 0 : 1, at = (x: number, y: number, z: number) => h.worn([x, y, z], -60), P = (u: number): [number, number, number] => [s * (18 + 14 * u), -88 - 176 * u, -6 - 34 * u];
    const line = through([0, 0.25, 0.5, 0.75, 1].map((u) => [...at(...P(u)), 6.4 * (1 - u) + 1.1]), 9);
    c.add(`horn${n}`, ribbon(line, 3), { tone: HORN, line: 1.1, shade: [2.6, 3], rim: 1.6, cast: [1, 3], dark: 0.24 });
    for (let k = 0; k < 5; k++) { const u = 0.04 + k * 0.07, [x, y] = at(...P(u)), [x2, y2] = at(...P(u + 0.012)), w = 6.4 * (1 - u); c.add(`ring${n}${k}`, ribbon(through([[x - w, y + 1, 0.3], [(x + x2) / 2, (y + y2) / 2 + 1.6, 1], [x + w, y + 1, 0.3]], 3)), only(HORN.sh, 0.9)); }
  }
}
const MAKE: HeadMake = { ...SCARFED, back: [{ at: [0, -30, -7], r: [54, 58, 52] }, { at: [0, 10, -7], r: [54, 42, 48] }], wear: mask, behind: horns, lash: 0, brow: 1, nose: 1, mouth: 1, eye: 1 };
const HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#6A3424' }, hair: tone('#3A2420', '#1E1012', '#6E4A3C', '#140A0C'), cloth: WHITE, rim: tone('#F4E8EE', '#CDB8C8', '#FFFFFF', '#7A5A66'), lip: '#B05044', mouth: '#5A1026' };

const base = Body3.base({ face: -10 }), { at, legs } = posing(base);
/** Chin up, chest out, the weight on his near leg, the far foot up on its toe; the far hand up and open beside his horn, the near one
 *  on his hip. */
export const PROUD = { feet: [[-22, 10, -26], [24, -8, 26]] as [[number, number, number], [number, number, number]], to: legs(at({ px: -8, py: -2, list: 6, side: 8, tip: 0, lean: 6, turn: -8 },
  { on: 'world', at: [-64, 104, 30], elbow: [-1, -0.2, -0.3], palm: [0.4, 0.2, 0.9], fingers: [0.2, 1, 0.2], grip: 'open' }, { on: 'world', at: [96, -36, 20], elbow: [0.8, 0.6, -0.3], palm: [-0.2, -0.1, 0.97], fingers: [0.2, -1, 0.1], grip: 'open' }), undefined, { at: [40, 176, 40], toes: [0.5, 0.7, 0.4], sole: [0.3, 0.9, 0.3] }) };
export const WINK: Partial<Face> = { in0: 4, mid0: 5, out0: 3, in1: -2, mid1: 1, out1: 2, eye0: 1, eye1: 0.05, laugh: 0.6, gx: 0.3, gy: -0.1, low: 0.4, mw: 17, mc: 5, mu: 0, ml: 9, mk: 2, up: 1, lo: 0, jaw: 1 };

export function drawOryx(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>) {
  const b = new CelBody(P, CHOC, { hand: HAND, foot: FOOT }), E = b.egg.bind(b), belly = new Round(b, 'belly', [33, 26]), ribs = new Round(b, 'ribs', [37, 27]);
  c.group('body', [INK, 3]);
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: WHITE, lit: 'fur', cuff: CHOC, inside: '#3A1E18', wide: 12.4, end: 11, cuffs: [14, 22] }), b.behind('arm', i)); b.lay(c, `hand${i}`, b.hand(i)); };
  // ---- a short tail with a dark tuft
  const [x, y] = b.at('hips', [-4, 8, -18]), tail = through([[x, y, 5.6], [x - 18, y + 12, 5.4], [x - 30, y + 30, 4]], 5), [tx, ty] = tail[tail.length - 1];
  c.add('tuft', between(through([[tx - 1, ty - 4], [tx - 9, ty + 6], [tx - 8, ty + 20], [tx - 2, ty + 32]], 5) as P2[], through([[tx + 1, ty - 4], [tx + 8, ty + 4], [tx + 6, ty + 18], [tx - 2, ty + 32]], 5) as P2[]), { tone: CHOC, line: 1, shade: [3, 3], rim: 1.4 });
  c.add('tail', ribbon(tail, 4), { tone: WHITE, line: 1, shade: [3, 3], rim: 1.6 });
  c.add('seat', hull(22, [E('hips', [0, 4, 0], [31, 14, 24]), E('hips', [0, -5, 0], [30, 8, 24])]), { tone: WHITE, line: 1, shade: [6, 6], lit: 'fur' });
  const order = b.z('sn0', [0, 10, 0]) > b.z('sn1', [0, 10, 0]) ? ([1, 0] as const) : ([0, 1] as const);
  arm(1);
  for (const i of order) { b.lay(c, `leg${i}`, [...paw(b, i, { tone: CHOC, sole: CHOC, toe: HORN }), ...trouser(b, i, { tone: WHITE, lit: 'fur', thigh: 17.6, knee: 13, calf: 12.2, end: 10.4 })], b.behind('leg', i)); hoop(c, `band${i}`, new Round(b, `sn${i}`, [12.6, 12.6]), 6, 3.4, CHOC.c); }
  neck(c, b, WHITE); torso(c, b, { tone: WHITE, lit: 'fur', wide: 0.98 });
  // (the chocolate stripe along his side, as on the animal, and his pale belly)
  c.add('flank', hull(26, [E('belly', [-27, -2, 4], [6, 16, 10]), E('ribs', [-30, 10, 2], [5, 12, 9])]), { tone: CHOC, line: 0.8, shade: [2, 2], rim: 1, inner: true });
  fold(c, 'side1', [[...belly.at(belly.mid + 70, -4), 0.3], [...belly.at(belly.mid + 54, 2), 1.8], [...belly.at(belly.mid + 46, 8), 0.3]], WHITE.sh);
  // ---- the scarf: tied at his throat, its point on his chest, one end over the shoulder
  c.add('scarf', hull(26, [E('ribs', [0, -20, 12], [20, 6, 12]), E('ribs', [4, -6, 18], [12, 10, 8]), E('ribs', [8, 8, 20], [3, 3, 3])]), { tone: CLAY, line: 1, shade: [4, 4], rim: 1.8, cast: [1, 4], dark: 0.28, lit: 'scarf' });
  c.add('knot', hull(16, [E('ribs', [-12, -18, 16], [7, 6, 6])]), { tone: CLAY, line: 1, shade: [2, 2], rim: 1.4, cast: [1, 3], dark: 0.3 });
  fold(c, 'scarff', [[...ribs.at(-4, -12, 3), 0.2], [...ribs.at(6, -4, 3), 1.4], [...ribs.at(8, 4, 3), 0.2]], CLAY.sh);
  new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face }); arm(0);
}

export const still: Still = { bg: '#D3DE86', base, pose: PROUD, head: { yaw: -16, roll: 8, nod: -10 }, face: WINK, draw: drawOryx };
