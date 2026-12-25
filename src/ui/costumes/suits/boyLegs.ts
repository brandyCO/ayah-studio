// The Kurdish boy's trousers when he is not standing: down on one knee, tying his shoe; or sat down with a bump, his knees together to the side.
// Drawn on him as he stands, the floor so much higher as he is lower (`KNEEL`); two bones carry it: his hips above, the floor below.
import { Egg, View, fill, leaf, line, mass, poly, shift, soften, type P2 } from '../../costume3d';
import type { Art, Kit, Piece } from '../kit/build';
import { soft, type Frame } from '../kit/frame';
import { lit, turned } from '../kit/stuff';
import { mat, type V3 } from '../../rig/skeleton';
import { BLUE, GOLD, RED, SASH, shoeArt } from './kurdish2';

/** How far his hips are from where they are when he stands. */
export const KNEEL: P2 = [-8, 27];
/** The top of the knee that is up, on him as he stands. */
export const KNEE: P2 = [74, 80];
const FLOOR = 216 - KNEEL[1] / 0.817, UP = FLOOR - 216, WOVEN = '#1D3F9A', FLAT = new View(0);
const S = (pts: P2[], n = 7) => soften(pts, n), folds = (L: P2[][], w = 4.6) => L.map((q) => leaf(S(q, 6), w));
/** A band round his ankle, from a to b, `w` half its width. */
function band(a: P2, b: P2, w: number): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (s: number, y: number): P2 => [a[0] + u[0] * s - u[1] * y, a[1] + u[1] * s + u[0] * y], bow = 4;
  const end = (s: number) => [-1, -0.6, 0, 0.6, 1].map((y) => at(s + bow * (1 - y * y), y * w)), out = poly([...S(end(0), 5), ...S(end(l), 5).reverse()]);
  return mass([out], RED, { dx: -3.4, dy: -3, over: line(poly(S(end(l / 2), 5), false), GOLD.c, 2.6) });
}
/** Baggy cloth in one drawn outline: its light from the egg it is nearest to, its folds where it is held. */
function bag(out: P2[], egg: Egg, creases: P2[][], cast: string[], weave: P2[][]): string {
  const d = poly(S([...out, out[0]], 9)), c = folds(creases);
  return mass([d], BLUE, { ...lit(turned(egg, FLAT, 0.3), 'cloth', BLUE, { k: 0.8 }), under: weave.map((q) => line(poly(S(q, 6), false), WOVEN, 1.5, ' stroke-opacity=".5"')).join(''), cast: [...cast, ...c], marks: fill(c.join(''), BLUE.ink!, ' fill-opacity=".55"') });
}
export const kneelBones: Record<string, { on: string; at: V3 }> = { kneel: { on: 'world', at: [0, 0, 0] } };
/** How far his hips are from there when he sits on the floor. */
export const SIT: P2 = [-6, 45];
/** The bone that stays on the floor, while he kneels or (`sits`) sits there. */
export const kneelAt = (P: Record<string, ArrayLike<number>>, sits = false) => { const D = sits ? SIT : KNEEL; P.kneel = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [D[0], D[1], 0]); };
/** Where the goat's hooves press on his knee, from its top. */
export const HOOVES = [15, -3];
/** On one knee: `back` lies behind his sash (the knee on the floor, that foot on its toes behind him), `front` over it (the knee that is up). */
export function kneelLegs(k: Kit, F: Frame, when: Art['when']): { back: Piece[]; foot: Piece[]; front: Piece[] } {
  const v = F.view, sash = SASH.outline(v), O = (name: string, svg: string, held = 0, morph?: Art['morph']): Art => ({ name, svg, cell: morph ? 5 : 7, when, morph, on: ([, y]) => { const w = held ? 1 : soft((y - 116) / 22); return [['pelvis', 1 - w], ['kneel', w]]; } });
  const down: P2[] = [[-42, 132], [-54, 142], [-66, 150], [-84, 152], [-92, 160], [-91, 172], [-86, FLOOR - 2], [-78, FLOOR + 1], [-52, FLOOR + 1], [-24, FLOOR + 1], [4, FLOOR + 1], [17, FLOOR - 1], [22, FLOOR - 7], [16, 166], [14, 152], [8, 134], [-16, 126]];
  const up: P2[] = [[4, 132], [20, 118], [41, 104], [60, 93], [76, 86], [92, 85], [105, 91], [113, 104], [112, 120], [105, 136], [97, 148], [88, 157], [68, 157], [59, 150], [50, 144], [38, 152], [20, 158], [2, 148]], upD = poly(S([...up, up[0]], 9));
  const dent = { by: 'dent', d: (_p: V3, x: number, y: number): V3 => [0, 3.4 * soft((KNEE[1] + 18 - y) / 16) * HOOVES.reduce((a, h) => a + Math.exp(-(((x - KNEE[0] - h) / 6.5) ** 2)), 0), 0] };
  const toes = `<g transform="translate(-99 ${(FLOOR - 12).toFixed(1)}) rotate(66) translate(-34 -214)">${shoeArt(FLAT, [0, 199, 0], 84)}</g>`;
  return {
    back: [
      O('kshoe0', toes, 1), O('kband0', band([-88, 163], [-100, 158], 11), 1),
      O('kleg0', bag(down, new Egg([-34, 156, 0], [58, 28, 30]), [[[-38, 138], [-46, 150], [-60, 158]], [[-20, 140], [-24, 156], [-36, 168]], [[-86, 158], [-74, 160], [-62, 166]], [[16, 166], [2, 163], [-14, 166]], [[20, 174], [4, 171], [-12, 174]]], [shift(sash, -4, 8), shift(sash, 4, 8), shift(upD, -3, 7), poly([[-100, FLOOR - 6], [-60, FLOOR - 4], [30, FLOOR - 5], [30, FLOOR + 8], [-100, FLOOR + 8]])], [[[-30, 138], [-44, 158], [-74, 170]], [[-14, 138], [-18, 160], [-34, FLOOR]], [[-52, 142], [-66, 156], [-88, 162]]])),
    ],
    // (his far hand comes round the leg from behind: over the shoe, under the knee)
    foot: [O('kshoe1', `<g transform="translate(0 ${UP.toFixed(1)})">${shoeArt(v, [74, 199, 4], 50)}</g>`, 1), O('kband1', band([77, 152], [76, 166], 20), 1)],
    front: [
      O('kleg1', bag(up, new Egg([68, 120, 0], [50, 38, 30]), [[[48, 143], [60, 134], [78, 129]], [[56, 149], [70, 143], [84, 141]], [[14, 134], [28, 128], [44, 116]], [[91, 155], [94, 143], [91, 134]], [[69, 157], [71, 149], [78, 143]]], [shift(sash, 4, 3)], [[[10, 144], [38, 128], [70, 104], [92, 104]], [[96, 104], [100, 126], [86, 157]], [[30, 116], [56, 100], [82, 93]], [[84, 108], [86, 134], [75, 156]]]), 0, [dent]),
    ],
  };
}
/** Sat on the floor: both knees up and together to the side, his toes in the air. The far leg first. */
export function sitLegs(F: Frame, when: Art['when']): Piece[] {
  const sash = SASH.outline(F.view), ON = 216 - SIT[1] / 0.817, O = (name: string, svg: string, held = 0): Art => ({ name, svg, cell: 7, when, on: ([x, y]) => { const w = held ? 1 : Math.max(soft((y - 122) / 20), soft((-x - 14) / 30)); return [['pelvis', 1 - w], ['kneel', w]]; } });
  const near: P2[] = [[30, 134], [10, 126], [-16, 120], [-40, 109], [-57, 104], [-71, 108], [-82, 121], [-92, 136], [-96, 145], [-86, 157], [-77, 157], [-69, 147], [-59, 138], [-50, 141], [-36, 152], [-16, ON], [12, ON + 1], [27, ON - 1], [34, 150]];
  const far = near.map(([x, y]): P2 => [x + 13, y - (x < -30 ? 13 : 6)]), d = (L: P2[]) => poly(S([...L, L[0]], 9)), egg = new Egg([-40, 130, 0], [52, 34, 30]);
  const foot = (i: 0 | 1, x: number, y: number, turn: number) => O(`sshoe${i}`, `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${turn}) translate(-7 -214)">${shoeArt(FLAT, [0, 199, 0], -84)}</g>`, 1);
  const C: P2[][] = [[[-60, 138], [-52, 128], [-38, 122]], [[-50, 142], [-38, 136], [-24, 135]], [[-92, 143], [-82, 134], [-76, 122]], [[-78, 156], [-74, 146], [-66, 138]], [[30, 136], [16, 138], [4, 144]], [[33, 146], [20, 149], [8, 154]]];
  const weave: P2[][] = [[[24, 142], [-10, 132], [-44, 118], [-64, 114]], [[-66, 114], [-80, 132], [-90, 150]], [[20, 152], [-14, 144], [-46, 128], [-60, 126]], [[-62, 128], [-72, 140], [-82, 154]]];
  return [
    foot(1, -72, ON - 18, 42), O('sband1', band([-74, 132], [-83, 143], 15), 1), O('sleg1', bag(far, new Egg([-27, 118, 0], [52, 34, 30]), C.slice(2, 3).map((c) => c.map(([x, y]): P2 => [x + 13, y - 13])), [shift(d(near), 4, -4), shift(sash, 0, 8)], [])),
    foot(0, -88, ON - 11, 52), O('sband0', band([-86, 144], [-96, 155], 16), 1), O('sleg0', bag(near, egg, C, [shift(sash, -4, 8), shift(sash, 3, 7)], weave)),
  ];
}
/** Where the laces come out of that shoe, on him as he stands. */
export const EYELET: P2 = [64, 147];
/** The loop he has already made: held by its end, not yet a bow. */
export const LOOP_LONG = 34, loopArt = () => { const L: P2[] = [[1, 0], [9, -5.4], [20, -7.4], [30, -4.4], [33, 0.6], [28, 5], [17, 5.6], [8, 3], [1, 0]], d = poly(S(L, 6), false); return line(d, RED.ink!, 5) + line(d, RED.c, 2.8); };
/** One lace, drawn straight: a red cord with a hard end. */
export const LACE = 40, laceArt = () => { const L = Array.from({ length: 9 }, (_, i): P2 => [1 + i * 4.5, 0]); return line(poly(L, false), RED.ink!, 5) + line(poly(L, false), RED.c, 2.8) + line('M36,0H39', '#FFF6E4', 3); };
