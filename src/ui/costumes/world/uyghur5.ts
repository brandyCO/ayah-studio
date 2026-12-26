// The Uyghur woman in the bold look (docs/costume-body.md, 9): a dress of atlas silk to the ankles, its ikat flames in saffron and white, a short
// black velvet jacket over it, a saffron scarf round her face and the four-sided doppa on top. Still only: a wave has just run through the silk;
// she holds the skirt out with one hand to look, the other at her cheek.
import { type Cel, type P2, type Style, type Tone } from '../../rig/cel';
import { Body3 } from '../kit/body3';
import { CelBody, type Bones } from '../kit/celBody';
import { CelHead, REST, SCARFED, type Band, type Face, type HeadAt, type HeadPaint } from '../kit/celHead';
import { flower, fold, gown, hull, neck, only, panel, ribbon, Round, shoe, sleeve, through, tone, torso } from '../kit/celWear';
import type { Still } from '../kit/celStill';
import { posing } from '../kit/pose3';
import { FOOT, HAND, INK, PAINT } from './pearldiver5Art';

const SKIN: Tone = { c: '#DFA374', sh: '#B56B45', hi: '#F8CBA0', edge: '#8A4425', back: '#CC8456' };
const ATLAS = tone('#D8236F', '#9A0F4E', '#FF7FAE', '#6A0838', '#C2266A'), SAFF = tone('#FFB321', '#D2780F', '#FFE08A', '#8A4410', '#EE9A22'), CREAM = '#FFF6E2', NAVY = '#2B2A8C';
const VELVET = tone('#2E2840', '#16121F', '#6A5E8C', '#0B0812', '#252033'), GOLD = tone('#FFC23C', '#D07F1E', '#FFEDA6', '#8A4A1E', '#EBA83A'), RED = tone('#B21748', '#7A0B30', '#E85A80', '#4E061E');
const CAPC = tone('#2A2436', '#120E1A', '#5E5478', '#0A0710', '#211C2C');
const DOPPA: Band = { w: 40, d: 38, y: -70, up: 5, half: 13, tilt: -3 };

/** The doppa: four stiff sides standing up from her scarf, a low flat top, a white almond on each side in front. */
function doppa(h: CelHead, c: Cel) {
  h.dome('dtop', { ...DOPPA, y: DOPPA.y - DOPPA.half }, 9, { tone: CAPC, line: 1.1, shade: [6, 4], rim: 2 }, 1.5);
  h.band('dside', DOPPA, { tone: CAPC, line: 1.1, shade: [8, 5], rim: 2.2, cast: [0, 5], dark: 0.34 }, 21, 4);
  ([-0.6, 0, 0.6] as const).forEach((u, i) => flower(c, `almond${i}`, h.ringAt(DOPPA, u, 0), 6.2, { petal: tone(CREAM, '#D8CDBE', '#FFFFFF', '#6B5FA0'), heart: GOLD.c, turn: 0.2, flat: Math.cos((u * Math.PI) / 2) ** 0.6, inner: true }));
}
const MAKE = { ...SCARFED, wear: doppa }, HEAD: HeadPaint = { ...PAINT, skin: { ...SKIN, edge: '#7E3A24' }, hair: tone('#3A2420', '#1E1014', '#6E4A3C', '#140A0C'), cloth: SAFF, rim: tone('#FFD36A', '#E0961E', '#FFF0B8', '#8A4A10'), lip: '#B85046', mouth: '#5A1026' };

const base = Body3.base({ face: 22 }), { at } = posing(base);
/** The silk has just come alive: she turns to it, one hand holding the skirt out wide, the other at her cheek. */
export const LOOK = { feet: [[-20, -6, 30], [22, 10, 4]] as [[number, number, number], [number, number, number]], to: at({ px: 6, py: 2, list: -4, tip: 3, lean: 4, side: 8, turn: 8 },
  { on: 'world', at: [-84, 156, 22], elbow: [-0.5, 0.1, 0.8], palm: [0.6, 0.2, 0.75], fingers: [-0.3, 0.9, 0.2], grip: 'open' }, { on: 'world', at: [24, -14, 40], elbow: [0.9, 0.6, 0.3], palm: [-0.7, 0, 0.7], fingers: [-0.1, -1, 0.1], grip: 'open' }) };
export const GASP: Partial<Face> = { in0: 3, mid0: 2.5, out0: 0, in1: 3, mid1: 2.5, out1: 0, eye0: 1.12, eye1: 1.12, gx: -0.7, gy: 0.75, low: 0.2, mw: 9, mc: 8, mu: 0, ml: 9, jaw: 6, up: 1, tongue: 0.5 };

export function drawUyghurWoman(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>, wind = 1) {
  const b = new CelBody(P, SKIN, { hand: HAND, foot: FOOT }), ribs = new Round(b, 'ribs', [39.5, 27.5]), belly = new Round(b, 'belly', [34, 27.5]), a0 = b.at('ft0', [0, 15, 0]), a1 = b.at('ft1', [0, 15, 0]);
  const arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, sleeve(b, i, { tone: VELVET, lit: 'jacket', cuff: GOLD, inside: '#0B0812', wide: 11, end: 9.5, cuffs: [24.5, 27.5] }), b.behind('arm', i)); b.lay(c, `hand${i}`, b.hand(i)); };
  c.group('body', [INK, 3]);
  // ---- her shoes, and the gown over them
  for (const i of [1, 0] as const) b.lay(c, `shoe${i}`, shoe(b, i, { tone: RED, sole: VELVET }));
  const g = gown(c, b, 'gown', belly, { tone: ATLAS, lit: 'gown', from: 3, hips: 38, hem: { x: (a0[0] + a1[0]) / 2 - 12 * wind, y: Math.max(a0[1], a1[1]) - 20, half: 64, round: 11, kick: -34 * wind, waves: 2.4 } });
  // (the ikat: flames in staggered rows down the silk, white inside saffron, each a drop pointed at both ends as the dye bleeds)
  for (let i = 0; i < 6; i++) for (let r = 0; r < 3; r++) { const u = -0.82 + i * 0.33 + (r % 2) * 0.08, k = 0.3 + 0.7 * Math.cos((u * Math.PI) / 2), lo = 20 + r * 34 + (i % 2) * 14, hi = lo + 24; if (hi > 112) continue;
    for (const j of [0, 1]) c.add(`ikat${i}${r}${j}`, ribbon(through(Array.from({ length: 5 }, (_, n) => { const [x, y] = g.at(u + (n % 2 ? 0.02 : -0.02), lo + (n * (hi - lo)) / 4); return [x, y, Math.sin((n / 4) * Math.PI) * (j ? 2.4 : 5.8) * k + 0.2]; }), 4)), j ? only(CREAM) : { tone: SAFF, line: 0.6, shade: [1, 1], rim: 0.6, inner: true }); }
  g.fold('fold0', -0.66, 4.6); g.fold('fold1', -0.2, 3.6, 0.7); g.fold('fold2', 0.28, 4.6, 0.9);
  g.strip('hem', 0, 9, { tone: SAFF, inner: true }); g.strip('heml', 8.6, 11.4, { tone: tone(NAVY, '#1A1960', '#5A5AD0', '#10103A'), line: 0.6, inner: true, shade: [1, 1], rim: 0.5 });
  // ---- the short velvet jacket, open down the middle, edged in gold
  neck(c, b, SKIN); torso(c, b, { tone: ATLAS, lit: 'gown', wide: 0.97 });
  const V: Style = { tone: VELVET, line: 1, shade: [8, 6], rim: 2.2, lit: 'jacket', cast: [1, 3], dark: 0.24 };
  const half = (s: 1 | -1) => { const n = s < 0 ? 0 : 1, rows: [Round, number, number, number][] = [[ribs, -18, s * 100, s * 15], [ribs, 0, s * 100, s * 14], [ribs, 14, s * 100, s * 18], [belly, 10, s * 100, s * 28]]; panel(c, `vest${n}`, rows, V); c.add(`vestg${n}`, ribbon(through(rows.map(([R, y, , q]) => [...R.at(q, y, 1.6), 2.2 * R.seen(q) ** 0.4]), 4)), { tone: GOLD, line: 0.6, shade: [0.8, 1], rim: 0.5, inner: true }); };
  half(1); half(-1);
  fold(c, 'pull', [[...ribs.at(-8, 6), 0.3], [...belly.at(-6, -4), 1.6], [...belly.at(-4, 4), 0.3]], ATLAS.sh);
  // ---- the scarf's ends come down over her shoulders
  const E = b.egg.bind(b); c.add('drape', hull(30, [E('ribs', [0, -27, 0], [22, 8, 20]), E('ribs', [0, -14, 2], [30, 9, 24])]), { tone: SAFF, line: 1, shade: [6, 5], rim: 2, cast: [1, 4], lit: 'scarf' });
  fold(c, 'drapef', [[...b.at('ribs', [-20, -18, 18]), 0.3], [...b.at('ribs', [-4, -10, 25]), 1.6], [...b.at('ribs', [14, -14, 22]), 0.3]], SAFF.sh);
  arm(0); new CelHead(c, HEAD, MAKE).draw(head, { ...REST, ...face }); arm(1);
}
export const still: Still = { bg: '#8FE3C6', base, small: 0.94, pose: LOOK, head: { yaw: -14, roll: 6, nod: 14 }, face: GASP, draw: (c, ...him) => drawUyghurWoman(c, ...him) };
