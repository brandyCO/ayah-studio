// The plain man's scene on a woman, no costume either: the example for whoever wears long sleeves, a long dress and a scarf, and for a body
// smaller than his (docs/costume-body.md, 4). Everything that moves is `plain.ts`; only who she is, her size and her clothes are here.
import { Lathe } from '../../costume3d';
import { Body3 } from '../kit/body3';
import { Clay, leg, longArm, robe, type Paint } from '../kit/bodyArt';
import { HEAD, type Costume } from '../kit/build';
import { Hood } from '../kit/parts';
import { PAINT, PLAN, plain, swing } from './plain';

const ROSE = { c: '#F2C9C2', sh: '#B4506A', op: 0.34, hi: '#FFE6DF' }, WEAR: Paint = { ...PAINT, scarf: { c: '#F2C9C2', shade: '#DDA2A4', hi: '#FFE6DF', ink: '#7A3048' }, tuck: { c: '#B4607A', shade: '#B4607A', hi: '#B4607A', ink: '#B4607A' } };
/** Her scarf round her head is a hood of cloth, close to it; what lies on her shoulders is a solid on her chest, so it goes with her chest. */
const SCARF = new Hood({ shell: new Lathe([[-84, 0, 0, 0, -6], [-79, 27, 26, 0, -6], [-64, 46, 47, 0, -6], [-40, 57, 58, 0, -5], [-8, 60, 60, 0, -4], [22, 57, 56, 0, -2], [44, 49, 47, 0, 0], [58, 40, 38, 0, 1], [68, 32, 30, 0, 1], [72, 18, 16, 0, 1]]), tone: ROSE, open: [46, 51, 2], rim: [49, 54.5, 2], rimTone: { ...ROSE, c: '#F7D8D1' }, lining: '#8E4458', well: '#D99A9A' });
const body = new Body3(PLAN, undefined, swing, 0.94);

export const plainWoman: Costume = {
  ...plain, id: 'plainWoman', who: { body: 1, skin: 2, hair: 0, beard: 0 }, real: body, play: { ...plain.play, own: (n) => body.step(n) },
  body(_f, F, k) {
    const c = new Clay(F, WEAR), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint();
    const hips = c.lump('hips', [c.hull('cloth', c.egg('hips', [0, -7, 0], [32, 11, 18]), c.egg('hips', [-16, 4, 0], [17, 13, 19], h0), c.egg('hips', [16, 4, 0], [17, 13, 19], h1))], { a: 0.14, z: -40 });
    const ribs = c.egg('ribs', [0, -2, 0], [36, 25, 26]), belly = c.egg('belly', [0, 0, 1.5], [33, 18, 26]), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.4, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    const top = c.lump('top', [c.hull('shirt', ribs, belly), c.hull('shirt', ribs, sh[0], throat), c.hull('shirt', ribs, sh[1], throat)], { a: 0.17, n: 44, wall: true });
    for (const i of [0, 1] as const) leg(c, i, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', fold: 'crease', tab: 'sole', hips, at: i ? h1 : h0 });
    robe(c, { cloth: 'shirt', edge: 'trim', fold: 'fold', long: 68, wide: 44, deep: 36 });
    // (all of her neck is under it: from under her chin to over her shoulders, its end tucked across)
    c.lump('neck', [c.hull('scarf', c.egg('ribs', [0, -20, 1], [19, 6, 17]), c.ball('ribs', [0, -36, 1], 17))], { z: 4, ink: 0 });
    c.lump('cape', [c.hull('scarf', c.egg('ribs', [0, -27, 0], [22, 8, 20]), c.egg('ribs', [0, -9, 1], [37, 8, 27]), c.egg('ribs', [0, 10, 6], [24, 6, 24])), { ...c.hull('tuck', c.egg('ribs', [-25, -15, 19], [1.4, 1.4, 1.4]), c.egg('ribs', [6, 5, 29], [0.4, 0.4, 0.4])), mark: { out: [0, 0, 1] } }], { z: 5, a: 0.2, n: 44 });
    for (const i of [0, 1] as const) longArm(c, i, { skin: 'skin', fine: 'fine', cloth: 'shirt', inside: 'inside', fold: 'fold', cuff: 'trim', body: top, at: i ? s1 : s0 });
    const ofArm = new Set(c.names.flatMap((n, i) => (/^(fore|palm|finger|thumb|handline)/.test(n) ? [i] : []))), neck = { bone: F.bones.indexOf('ribs'), at: [0, -32, 0] as [number, number, number] }, NEAR = 18;
    return [...k.floor({ rx: 62, op: 0.1, foot: 28 }), c.form('body', { ...neck, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { ...neck, from: NEAR, only: (l) => ofArm.has(l) })];
  },
  head: (f, v) => SCARF.pieces(f, v),
};
