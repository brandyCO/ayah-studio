// The Kurdish boy's trousers when he is not standing: down on one knee, tying his shoe; or sat down with a bump, one knee up and the other leg out to the side.
// Drawn on him as he stands, the floor so much higher as he is lower (`KNEEL`); two bones carry it: his hips above, the floor below.
import { Egg, View, fill, leaf, line, mass, poly, shift, soften, type P2 } from '../../costume3d';
import type { Art, Kit, Piece } from '../kit/build';
import { soft, type Frame } from '../kit/frame';
import { lit, turned } from '../kit/stuff';
import { mat, type V3 } from '../../rig/skeleton';
import { BLUE, CREAM, GOLD, RED, SASH, SOLE, shoeArt } from './kurdish2';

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
export const kneelBones: Record<string, { on: string; at: V3 }> = { kneel: { on: 'world', at: [0, 0, 0] }, sit0: { on: 'world', at: [0, 0, 0] }, sit1: { on: 'world', at: [0, 0, 0] } };
/** How far his hips are from there when he sits on the floor. */
export const SIT: P2 = [-6, 45];
/** The floor under him then, on him as he stands. */
const LOW = 145;
/** The bone that stays on the floor while he kneels. */
export const kneelAt = (P: Record<string, ArrayLike<number>>) => { P.kneel = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [KNEEL[0], KNEEL[1], 0]); };
/** Where his legs are when he sits: `up` from the floor (he is not down yet); each leg raised by an angle, and how far it is out: along the
 *  floor for one that lies, in height for the knee that is up. */
export const sitAt = (P: Record<string, ArrayLike<number>>, up: number, fly: [number, number], out: [number, number], kick: boolean) => {
  const X = [0, 132];
  for (const i of [0, 1] as const) {
    const a = (-fly[i] * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), lies = i === 1 || kick, w = lies ? out[i] : 1, h = lies ? 1 : out[i], [x, y] = [X[0], lies ? X[1] : LOW];
    P[`sit${i}`] = mat([c * w, -s * h, 0, s * w, c * h, 0, 0, 0, 1], [SIT[0] + x - (x * c * w - y * s * h), SIT[1] - up + y - (x * s * w + y * c * h), 0]);
  }
};
/** How far his hips are from there when he squats, both feet flat and wide. */
export const SQUAT_LOW = 27;
const DOWN = 216 - SQUAT_LOW / 0.817;
export const squatBone: Record<string, { on: string; at: V3 }> = { squat: { on: 'world', at: [0, 0, 0] } };
/** The bone that stays on the floor while he squats. */
export const squatAt = (P: Record<string, ArrayLike<number>>) => { P.squat = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, SQUAT_LOW, 0]); };
/** Squatting: both knees out to the sides, the baggy cloth hanging between them almost to the floor (his own shoes and ankle bands stay as they are, over it). */
export function squatLegs(k: Kit, when: Art['when']): Piece {
  const sash = SASH.outline(k.F.view), out: P2[] = [[-54, 126], [-74, 128], [-92, 134], [-100, 145], [-96, 157], [-84, 165], [-66, 169], [-44, 170], [-24, DOWN - 8], [-4, DOWN - 3], [16, DOWN - 3], [34, DOWN - 8], [54, 170], [78, 169], [98, 165], [110, 156], [113, 144], [104, 133], [84, 127], [60, 125], [4, 120]];
  const creases: P2[][] = [[[4, 138], [2, 154], [6, 172]], [[-88, 142], [-62, 148], [-34, 162]], [[-92, 153], [-72, 156], [-50, 165]], [[-58, 138], [-40, 148], [-20, 168]], [[102, 141], [78, 147], [48, 161]], [[105, 152], [86, 156], [64, 165]], [[72, 137], [54, 147], [32, 168]]];
  return { name: 'squat', svg: bag(out, new Egg([-10, 142, 0], [112, 40, 40]), creases, [shift(sash, -3, 9), shift(sash, 3, 9)], [[[-90, 138], [-50, 146], [-10, 176]], [[-94, 150], [-60, 156], [-24, 172]], [[104, 138], [66, 146], [24, 176]], [[108, 150], [74, 156], [38, 172]]]), cell: 8, when, on: ([, y]) => { const w = soft((y - 124) / 26); return [['pelvis', 1 - w], ['squat', w]]; } } as Art;
}
/** Where the goat's hooves press on his knee, from its top. */
export const HOOVES = [15, -3];
/** On one knee: `back` lies behind his sash (the knee on the floor, that foot on its toes behind him), `front` over it (the knee that is up; `shade`: his sash's on it, for a body that stays over it). */
export function kneelLegs(k: Kit, F: Frame, when: Art['when'], shade = true): { back: Piece[]; foot: Piece[]; front: Piece[] } {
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
      O('kleg1', bag(up, new Egg([68, 120, 0], [50, 38, 30]), [[[48, 143], [60, 134], [78, 129]], [[56, 149], [70, 143], [84, 141]], [[14, 134], [28, 128], [44, 116]], [[91, 155], [94, 143], [91, 134]], [[69, 157], [71, 149], [78, 143]]], shade ? [shift(sash, 4, 3)] : [], [[[10, 144], [38, 128], [70, 104], [92, 104]], [[96, 104], [100, 126], [86, 157]], [[30, 116], [56, 100], [82, 93]], [[84, 108], [86, 134], [75, 156]]]), 0, [dent]),
    ],
  };
}
/** Sat on the floor, turned a little to one side, two legs that are never a pair: the near knee up with its shoe flat in front of him
 *  (`KNEE_UP`), the far leg stretched out along the floor to the side, its sole to us (`OUT`). As he falls (`kick`) the near one is thrown out
 *  too. Each leg is on a bone of its own (`sit0`, `sit1`). The far leg first. */
const KNEE_UP: P2[] = [[24, 128], [6, 115], [-14, 103], [-32, 92], [-50, 82], [-65, 78], [-79, 83], [-88, 96], [-88, 112], [-85, 128], [-86, 139], [-78, 148], [-64, 151], [-50, 149], [-45, 139], [-45, 126], [-40, 116], [-32, 123], [-20, 135], [-6, 145], [10, 151], [28, 152], [44, 149], [38, 139]];
const OUT: P2[] = [[-24, 126], [2, 121], [28, 119], [46, 121], [62, 128], [80, 131], [92, 134], [95, 146], [91, 158], [76, 161], [52, 162], [26, 162], [2, 162], [-20, 157], [-30, 146], [-31, 134]];
/** A foot that shows its sole, its leg coming from the left. */
function soleFoot(at: P2, turn: number): string {
  const up = poly(S([[-9, -11], [2, -15], [9, -25], [18, -29], [25, -20], [24, 6], [18, 17], [6, 16], [-8, 12], [-9, -11]], 7)), sole = poly(S([[17, -30], [26, -28], [30, -17], [28, -4], [28, 8], [24, 17], [16, 18], [11, 10], [12, -2], [9, -14], [11, -25], [17, -30]], 8)), inner = S([[18, -25], [24.5, -23], [26.6, -15], [24.6, -4], [24.6, 7], [21.6, 13], [17, 13.6], [14.4, 8], [15.4, -3], [12.6, -13], [14, -21], [18, -25]], 8);
  return `<g transform="translate(${at[0]} ${at[1]}) rotate(${turn})">${mass([up], CREAM, { dx: -4, dy: -4, over: line(poly(S([[-6, 13], [-1, 0], [3, -14]], 6), false), RED.c, 3.2) })}${mass([sole], SOLE, { dx: -3, dy: -3, marks: line(poly(inner, false), SOLE.sh, 1.3, ' stroke-opacity=".5" stroke-dasharray="3 2.4"') })}</g>`;
}
export function sitLegs(F: Frame, when: Art['when']): Piece[] {
  const ON = 216 - SIT[1] / 0.817, kicked = { by: 'kick', is: 1 }, drawnUp = { by: 'kick', is: 0 };
  // (his shoe goes with the bone; the cloth above it more and more, its root stays with his hips)
  const O = (i: 0 | 1, name: string, svg: string, w: (x: number, y: number) => number, and?: { by: string; is: number }): Art => ({ name: `${name}${i}`, svg, cell: 7, when: and ? { ...when!, and } : when, on: ([x, y]) => { const u = w(x, y); return [['pelvis', 1 - u], [`sit${i}`, u]]; } });
  const all = () => 1, along = (x: number) => soft((x + 6) / 46), upward = (x: number) => 1 - 0.65 * soft((x + 40) / 40);
  const out = (i: 0 | 1, and?: { by: string; is: number }): Piece[] => {
    const down = i ? 0 : 5, D = (q: P2[]) => q.map(([x, y]): P2 => [i ? Math.max(x, -16 + Math.abs(y - 143) * 0.35) : x - 4, y + down]); // (the far one's root hides behind the near thigh)
    return [
      O(i, 'sshoe', soleFoot([98 + (i ? 0 : -4), 146 + down], i ? 7 : 3), all, and),
      O(i, 'sleg', bag(D(OUT), new Egg([34, 141 + down, 0], [66, 24, 26]), [[[86, 137], [74, 139], [60, 145]], [[87, 152], [76, 151], [64, 154]], [[48, 122], [52, 132], [48, 146]], [[36, 121], [38, 130], [33, 140]]].map((q) => D(q as P2[])), i ? [shift(poly(S([...KNEE_UP, KNEE_UP[0]], 9)), 13, 4)] : [], [[[0, 126], [40, 125], [84, 136]], [[-4, 139], [40, 138], [88, 145]], [[-4, 151], [40, 152], [86, 153]]].map((q) => D(q as P2[]))), along, and),
      O(i, 'sband', band(D([[88, 145]])[0], D([[100, 145.5]])[0], 13.6), all, and),
    ];
  };
  const drawn = [
    O(0, 'ushoe', `<g transform="translate(-66 ${(ON + 5 - 216).toFixed(1)})">${shoeArt(FLAT, [0, 199, 0], -50)}</g>`, all, drawnUp), O(0, 'uband', band([-65, 144], [-66, 156], 17), all, drawnUp),
    O(0, 'uleg', bag(KNEE_UP, new Egg([-20, 96, 0], [100, 66, 50]), [[[-56, 149], [-55, 138], [-59, 126]], [[-67, 150], [-68, 137], [-74, 126]], [[-78, 147], [-79, 137], [-82, 128]], [[-42, 118], [-52, 112], [-62, 114]], [[-38, 119], [-40, 106], [-50, 97]]], [poly(S([[-46, 118], [-34, 110], [-14, 118], [8, 132], [34, 136], [52, 150], [20, 162], [-10, 156], [-46, 118]], 8))], [[[-60, 80], [-68, 108], [-66, 148]], [[-72, 82], [-79, 108], [-76, 146]], [[-46, 87], [-28, 100], [6, 132]], [[-42, 100], [-22, 116], [12, 146]]]), upward, drawnUp),
  ];
  // (what he sits on, all of it in the shade of his leg)
  const seat = poly(S([[-10, 122], [30, 122], [34, 140], [24, ON - 3], [6, ON - 2], [-8, ON - 6], [-12, 140], [-10, 122]], 8));
  return [{ name: 'seat', svg: mass([seat], BLUE, { cast: [seat] }), cell: 14, when, on: 'pelvis' }, ...out(1), ...out(0, kicked), ...drawn];
}
/** Where the laces come out of that shoe, on him as he stands. */
export const EYELET: P2 = [64, 147];
/** The loop he has already made: held by its end, not yet a bow. */
export const LOOP_LONG = 34, loopArt = () => { const L: P2[] = [[1, 0], [9, -5.4], [20, -7.4], [30, -4.4], [33, 0.6], [28, 5], [17, 5.6], [8, 3], [1, 0]], d = poly(S(L, 6), false); return line(d, RED.ink!, 5) + line(d, RED.c, 2.8); };
/** One lace, drawn straight: a red cord with a hard end. */
export const LACE = 40, laceArt = () => { const L = Array.from({ length: 9 }, (_, i): P2 => [1 + i * 4.5, 0]); return line(poly(L, false), RED.ink!, 5) + line(poly(L, false), RED.c, 2.8) + line('M36,0H39', '#FFF6E4', 3); };
