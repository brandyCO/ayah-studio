// The Kurdish boy's trousers when he is not standing: down on one knee, tying his shoe.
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
export const KNEE: P2 = [63, 90];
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
/** The bone that stays on the floor. */
export const kneelAt = (P: Record<string, ArrayLike<number>>, x = 0) => { P.kneel = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [KNEEL[0] + x, KNEEL[1], 0]); };
/** On one knee: `back` lies behind his sash (the knee on the floor, that foot on its toes behind him), `front` over it (the knee that is up). */
export function kneelLegs(k: Kit, F: Frame, when: Art['when']): { back: Piece[]; front: Piece[] } {
  const v = F.view, sash = SASH.outline(v), O = (name: string, svg: string, held = 0): Art => ({ name, svg, cell: 7, when, on: ([, y]) => { const w = held ? 1 : soft((y - 116) / 22); return [['pelvis', 1 - w], ['kneel', w]]; } });
  const down: P2[] = [[-42, 132], [-54, 142], [-66, 151], [-84, 152], [-91, 160], [-90, 172], [-80, FLOOR - 1], [-52, FLOOR + 1], [-24, FLOOR + 1], [0, FLOOR - 1], [12, 170], [14, 152], [8, 134], [-16, 126]];
  const up: P2[] = [[4, 132], [22, 120], [42, 107], [62, 98.5], [80, 98], [93, 107], [99, 122], [101, 138], [99, 151], [92, 157], [73, 157], [65, 149], [54, 143], [40, 151], [20, 157], [2, 148]], upD = poly(S([...up, up[0]], 9));
  const toes = `<g transform="translate(-99 ${(FLOOR - 12).toFixed(1)}) rotate(66) translate(-34 -214)">${shoeArt(FLAT, [0, 199, 0], 84)}</g>`;
  return {
    back: [
      O('kshoe0', toes, 1), O('kband0', band([-88, 163], [-100, 158], 11), 1),
      O('kleg0', bag(down, new Egg([-34, 158, 0], [56, 30, 30]), [[[-38, 138], [-46, 150], [-60, 158]], [[-20, 140], [-24, 156], [-36, 170]], [[-86, 158], [-74, 160], [-62, 166]], [[-84, 172], [-70, 170], [-58, 172]]], [shift(sash, -4, 8), shift(sash, 4, 8), shift(upD, -3, 7)], [[[-30, 138], [-44, 158], [-74, 170]], [[-14, 138], [-18, 160], [-34, FLOOR]], [[-52, 142], [-66, 156], [-88, 162]]])),
    ],
    front: [
      O('kshoe1', `<g transform="translate(0 ${UP.toFixed(1)})">${shoeArt(v, [84, 199, 4], 50)}</g>`, 1), O('kband1', band([82, 152], [85, 166], 20.5), 1),
      O('kleg1', bag(up, new Egg([62, 126, 0], [44, 32, 30]), [[[53, 142], [64, 134], [80, 129]], [[60, 148], [72, 142], [86, 141]], [[14, 134], [28, 129], [44, 118]], [[92, 155], [92, 144], [87, 136]], [[73, 157], [73, 150], [78, 144]]], [shift(sash, 4, 3)], [[[10, 144], [38, 130], [68, 114], [84, 116]], [[88, 114], [92, 134], [87, 157]], [[30, 118], [54, 106], [76, 105]], [[72, 120], [77, 138], [76, 157]]])),
    ],
  };
}
/** Where the laces come out of that shoe, on him as he stands. */
export const EYELET: P2 = [75, 141];
/** One lace, drawn straight: a red cord with a hard end. */
export const LACE = 40, laceArt = () => { const L = Array.from({ length: 9 }, (_, i): P2 => [1 + i * 4.5, 0]); return line(poly(L, false), RED.ink!, 5) + line(poly(L, false), RED.c, 2.8) + line('M36,0H39', '#FFF6E4', 3); };
