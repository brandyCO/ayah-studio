// The pearl diver as flat shapes on the bones (docs/costume-body.md, "The bold look"): his clothes, his pearl, all of him in his
// order. The body is ../kit/celBody.ts, the head ../kit/celHead.ts; the film is pearldiver5.ts.
import { ball, hull, none, ribbon, through, type Cel, type P2, type Style, type Tone } from '../../rig/cel';
import { CelBody, type Bones, type P3, type Piece } from '../kit/celBody';
import { CelHead, type Face, type HeadAt, type HeadPaint } from '../kit/celHead';

export const INK = '#2B1230';
const SKIN: Tone = { c: '#D08A52', sh: '#A4552F', hi: '#F2B981', edge: '#8A4425', back: '#C2703F' }, NAVY: Tone = { c: '#2F6FE0', sh: '#2143A6', hi: '#7DB1FF', edge: '#1B3590', back: '#3E5FD0' }, CUFF: Tone = { c: '#3F7EEC', sh: '#264DB4', hi: '#93BEFF', edge: '#1B3590', back: '#446BD8' };
const LINEN: Tone = { c: '#F6E3C4', sh: '#D3AD8C', hi: '#FFF9EC', edge: '#A9775A', back: '#E8C8A8' }, ROLL: Tone = { c: '#FBECD2', sh: '#D9B798', hi: '#FFFBF0', edge: '#A9775A', back: '#EBD0B4' }, ROPE: Tone = { c: '#F7B84E', sh: '#C8742A', hi: '#FFE39A', edge: '#8A4A1E', back: '#E39A3C' }, HAIR: Tone = { c: '#3C2824', sh: '#1E1216', hi: '#75503F', edge: '#170C12', back: '#4B3340' };
export const PAINT: HeadPaint = {
  skin: { ...SKIN, edge: '#74311F' }, hair: HAIR, cap: { c: '#FFFDF6', sh: '#BDB2E4', hi: '#FFFFFF', edge: '#5B4C8F', back: '#DCD4F4' }, band: { c: '#FFFDF6', sh: '#B4A7E0', hi: '#FFFFFF', edge: '#5B4C8F', back: '#DCD4F4' }, dots: '#7F6CC9', lash: '#1E1216',
  iris: ['#B8713A', '#6E3B1E'], pupil: '#1A0E14', mouth: '#4A1022', tooth: ['#FFFFFF', '#D8D6EE'], tongue: '#F0696B', lip: '#A9502F',
};
export const HAND = 1.34, FOOT = 1.22;
const D = Math.PI / 180, oval = (x: number, y: number, a: number, b: number, tilt: number, n: number) => { const C = Math.cos(tilt * D), S = Math.sin(tilt * D); return hull(n, [{ x, y, a: [a * C, -b * S, 0, a * S, b * C, 0] }]); }, only = (c: string, op = 1): Style => ({ tone: { c, sh: c, hi: c, edge: c }, flat: true, inner: true, op });
/** One moment of him: his bones, his head and face, and what goes over what. */
export interface Him { P: Bones; head: HeadAt; face: Face; /** Which arms are seen before his chest; what of them before his head (0 nothing, 1 the hand, 2 all that is bare). */ front: [boolean, boolean]; over: [number, number]; /** The two ends of his rope: places along each. */ ends?: P2[][] }

export function drawDiver(c: Cel, o: Him, last: Record<string, string[]> = {}) {
  const b = new CelBody(o.P, SKIN, { hand: HAND, foot: FOOT }, last), E = b.egg.bind(b);
  c.group('body', [INK, 3]);
  // ---- the trousers: puffed, gathered under the knee by a rolled end that goes round the calf
  c.add('seat', hull(20, [E('hips', [0, 4, 0], [30, 11, 21]), E('hips', [0, -4, 0], [30, 8, 22])]), { tone: LINEN, line: 1, shade: [6, 6], lit: 'linen' });
  const leg = (i: 0 | 1): Piece[] => {
    const x = i ? -1 : 1, th = `th${i}`, sn = `sn${i}`, S: Style = { tone: LINEN, line: 1, shade: [7, 5], rim: 2, lit: 'linen' }, down = b.near(sn, [0, 1, 0]), bend = 1 - Math.max(-1, Math.min(1, [1, 4, 7].reduce((s, j) => s + o.P[th][j] * o.P[sn][j], 0))), fold = Math.min(1, bend * 1.6);
    return [
      { name: th, z: b.z(th, [0, 16, 0]), style: S, ring: hull(24, [E(th, [x * 1, 0, 0], [15.6, 12, 17], 0), E(th, [0, 13, 0], [16.2, 14, 17]), E(sn, [0, 0, 0.6], 14.8, 1, b.way(th, [0, 1, 0]))]) },
      { name: `cl${i}`, z: b.z(sn, [0, 7, 0]), style: { ...S, cast: [1, 4], dark: 0.24 }, ring: hull(24, [E(sn, [0, 0, 0.6], 14.8, 1, b.way(sn, [0, -1, 0])), E(sn, [0, 7, 0], [15.2, 9, 15.4]), E(sn, [0, 14, 0], [12.4, 1, 12.6], 0)]) },
      // (the fold behind and under a bent knee)
      { name: `crease${i}`, z: b.z(sn, [0, 7, 0]) + 0.1, style: only(LINEN.sh, 0.8), ring: ribbon(through([[...b.at(sn, [x * -8, 2, 10.5]), 0.2 * fold], [...b.at(sn, [x * -1, 5.5, 14]), 1.9 * fold], [...b.at(sn, [x * 7, 3, 11.5]), 0.2 * fold]], 3)) },
      { name: `roll${i}`, z: b.z(sn, [0, 15.6, 0]), style: { tone: ROLL, line: 1, shade: [5, 3.4], rim: 1.8, cast: [1, 4], dark: 0.3, lit: 'linen' }, ring: hull(28, [E(sn, [0, 14.6, 0], [13.6, 3, 13.8]), E(sn, [0, 17.6, 0], [13.4, 3, 13.6])]) },
      { name: `in${i}`, z: b.z(sn, [0, 15.6, 0]) + 0.05, style: only(LINEN.edge), ring: down > 0 ? hull(14, [E(sn, [0, 19.6, 0], [11.4, 0.5, 11.6])]) : none(14) },
      ...b.leg(i, 16),
    ];
  };
  const legs = b.z('sn0', [0, 10, 0]) > b.z('sn1', [0, 10, 0]) ? ([1, 0] as const) : ([0, 1] as const);
  for (const i of legs) b.lay(c, `leg${i}`, leg(i), b.behind('leg', i));

  // ---- an arm out of its sleeve: the hem goes round it
  const sleeve = (i: 0 | 1): Piece[] => { const ua = `ua${i}`, S: Style = { tone: NAVY, line: 1, shade: [6, 5], rim: 2.2, lit: 'shirt' }, home = b.toward([ua, [0, 0, 0]], ['ribs', [0, 2, 0]], 1.3), open = b.near(ua, [0, 1, 0]); return [
    { name: ua + 's', z: b.z(ua, [0, 8, 0]), style: S, ring: hull(24, [E(`sh${i}`, [i ? -3 : 3, 2, 0], 13, 0), E(ua, [0, -1, 0], 15, 1, home), E(ua, [0, 8, 0], [15.6, 12, 15.6], 1), E(ua, [0, 15.4, 0], [14.4, 1, 14.4], 0)]) },
    { name: `cuff${i}`, z: b.z(ua, [0, 17, 0]), style: { tone: CUFF, line: 0.9, shade: [4.6, 3], rim: 1.7, cast: [1.5, 4], dark: 0.3, lit: 'shirt' }, ring: hull(28, [E(ua, [0, 15.6, 0], [14.8, 2.4, 14.8]), E(ua, [0, 18.6, 0], [15, 2.4, 15])]) },
    { name: `inarm${i}`, z: b.z(ua, [0, 17, 0]) + 0.05, style: only('#16286B'), ring: open > 0 ? hull(14, [E(ua, [0, 20.4, 0], [13, 0.5, 13])]) : none(14) },
  ]; };
  const hand = (i: 0 | 1) => b.lay(c, `hand${i}`, b.hand(i), b.behind('arm', i)), arm = (i: 0 | 1) => { b.lay(c, `arm${i}`, o.over[i] > 1 ? sleeve(i) : [...sleeve(i), ...b.arm(i, 18)], b.behind('arm', i)); if (!o.over[i]) hand(i); };
  for (const i of [0, 1] as const) if (!o.front[i]) arm(i);
  trunk(c, b, o);
  for (const i of [0, 1] as const) if (o.front[i]) arm(i);
  drawHead(c, o.head, o.face);
  for (const i of [0, 1] as const) if (o.over[i]) { if (o.over[i] > 1) b.lay(c, `arm${i}`, b.arm(i, 18)); hand(i); }
}

export function drawHead(c: Cel, at: HeadAt, f: Face) { new CelHead(c, PAINT).draw(at, f); }
function trunk(c: Cel, b: CelBody, o: Him) {
  const E = b.egg.bind(b), round = (bone: string, q: number, y: number, r: P2): P3 => { void bone; return [Math.sin(q * D) * r[0], y, Math.cos(q * D) * r[1]]; }, seen = (bone: string, q: number, r: P2) => Math.max(0, b.near(bone, [Math.sin(q * D) * (r[1] / r[0]), 0, Math.cos(q * D)]));
  // (a fold: a sliver of shade that runs round him with the cloth and goes out where he turns away)
  const fold = (name: string, a: [string, P3], m: [string, P3], z: [string, P3], w: number) => c.add(name, ribbon(through([[...b.at(...a), Math.min(0.2, w)], [...b.at(...m), w], [...b.at(...z), Math.min(0.2, w)]], 3)), only(NAVY.sh, 0.85));
  c.add('neck', hull(16, [E('ribs', [0, -20, 1], [15, 5, 13], 0), E('ribs', [0, -34, 1], 13)]), { tone: SKIN, line: 0, shade: [5, 5], lit: 'neck' });
  const S: Style = { tone: NAVY, line: 1, lit: 'shirt' };
  c.add('skirt', hull(28, [E('belly', [0, 9, 0], [29.5, 4, 24], 0), E('hem', [0, 2, 0], [35, 7, 27]), E('hips', [0, 5, 0], [36.5, 5, 28])]), { ...S, shade: [9, 5], rim: 2, cast: [1, 5] });
  [-44, 14, 58].forEach((q, k) => fold(`pleat${k}`, ['belly', round('belly', q, 12, [30, 24])], ['hem', round('hem', q + 4, 3, [34.5, 26.5])], ['hips', round('hips', q + 7, 8, [36.5, 27.5])], 2.3 * seen('hem', q, [34, 26]) ** 0.5));
  c.add('chest', hull(36, [E('ribs', [0, -2, 0], [40, 23, 28]), E('ribs', [0, 8, 0], [38, 16, 27]), E('belly', [0, 4, 0], [30, 9, 24], 0), E('sh0', [2, 2, 0], 14), E('sh1', [-2, 2, 0], 14)]), { ...S, line: 0.6, shade: [12, 7], rim: 2.4 });
  // (it is pulled in by the rope and up by the arms)
  ([[-36, -44, 2.6], [-15, -17, 1.8], [24, 29, 2], [47, 57, 2.8]] as const).forEach(([q, r, w], k) => fold(`tuck${k}`, ['belly', round('belly', q, 5, [30, 24])], ['belly', round('belly', (q + r) / 2, -5, [32, 25])], ['ribs', round('ribs', r, 11, [37.5, 26.5])], w * seen('belly', q, [30, 24]) ** 0.5));
  const face = Math.max(0, Math.min(1, 3 * b.near('ribs', [0, 0, 1]) - 0.6)); c.add('slit', ribbon([[...b.at('ribs', [0, -14, 28]), 1.1 * face], [...b.at('ribs', [0, 4, 28]), 1.2 * face], [...b.at('ribs', [0, 14, 27]), 0.4 * face]]), only(NAVY.edge));
  for (const k of [0, 1]) c.add(`button${k}`, hull(12, [E('ribs', [4.4, -4 + k * 11, 28], [2.7 * face, 2.7 * face, 0.5 * face])]), only('#FFF4DE'));
  // ---- the rope: one fat twist of it, as far as he is seen, its two ends free
  const M = o.P.belly, mid = Math.atan2(M[6] * 29, M[8] * 23.4) / D, at = (q: number, y: number): P2 => b.at('belly', round('belly', q, y, [29, 23.4]));
  c.add('rope', ribbon(Array.from({ length: 15 }, (_, j) => [...at(mid - 90 + (180 * j) / 14, 9), 5.8]), 3), { tone: ROPE, line: 1, shade: [3, 3.2], rim: 1.7, cast: [1, 4.5] });
  for (let j = 0; j < 24; j++) { const q = j * 15, k = Math.max(0, Math.cos((q - mid) * D)), w = k ** 0.6; c.add(`twist${j}`, k < 0.1 ? none(10) : ribbon([[...at(q, 14.4), 0.7 * w], [...at(q + 5, 9), 1.4 * w], [...at(q + 11, 3.6), 0.7 * w]]), only(ROPE.edge, 0.75)); }
  const K = at(38, 9), ends = o.ends ?? [[4.5, 19], [-3, 15]].map(([x, l]) => [K, [K[0] + x * 0.7, K[1] + l * 0.55], [K[0] + x, K[1] + l]] as P2[]), S2: Style = { tone: ROPE, line: 1, shade: [2.2, 2.2], rim: 1.2, cast: [1, 2.4] };
  ends.forEach((e, k) => c.add(`end${k}`, ribbon(through(e.map(([x, y], i) => [x, y, i === e.length - 1 ? 4.3 : 3.2]), 2), 2), S2)); c.add('knot', hull(16, [ball(K[0], K[1], 7.2)]), { ...S2, cast: [1, 3] });
}

/** The pearl, in the same light as he: its colours turn with it (`turn` degrees), its bright window stays where the light is. */
export function drawPearl(c: Cel, x: number, y: number, turn: number, R = 84) {
  c.group('behind', [INK, 3]).add('pearl', hull(56, [ball(x, y, R)]), { tone: { c: '#FBF1E6', sh: '#D6BBDC', hi: '#FFFFFF', edge: INK, back: '#F3D3CB' }, shade: [13, 15], rim: 3, soft: 0.9 });
  ([[60, 206, 56, 4.6, '#F7B9CF', 0.8], [58, 327, 45, 5, '#A9E4DE', 0.85], [56, 78, 50, 4.6, '#D3B2F0', 0.75]] as const).forEach(([r, a, w, t, col, op], k) => c.add(`arc${k}`, ribbon(Array.from({ length: 11 }, (_, i) => { const u = i / 10, q = (a + turn - w + 2 * w * u) * D; return [x + (Math.cos(q) * r * R) / 84, y + (Math.sin(q) * r * R) / 84, 0.4 + ((t * R) / 84) * Math.sin(Math.PI * u) ** 0.6]; })), only(col, op)));
  c.add('window', oval(x - 0.43 * R, y - 0.5 * R, 0.2 * R, 0.115 * R, -41, 18), only('#FFFFFF')).add('spark', oval(x - 0.665 * R, y - 0.215 * R, 0.06 * R, 0.04 * R, -63, 10), only('#FFFFFF'));
}
