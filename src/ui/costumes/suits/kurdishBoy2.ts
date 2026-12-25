// The Kurdish boy, round two: his father's blue suit made small, and his father's turban, which nobody made small.
// Its shape in plain black: a mountain with a boy under it, and on the mountain a goat.
// His feeling: he has something on his head that somebody else wants to be on top of. The joke: the little mountain goat takes it
// for a mountain, and he is as good as one: he is climbed, he does not dare to move, he grows; and then he is only a boy again.
import { fill, inside, leaf, line, poly, soften, type P2, type P3 } from '../../costume3d';
import { HEAD_D } from '../common';
import { HEAD, acting, deepLathe, mouthAt, type Art, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { Frame, flat, soft, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm } from '../kit/stuff';
import { mat, place, type V3 } from '../../rig/skeleton';
import { reach, type Reach } from '../kit/real';
import { onFloor } from '../kit/steps';
import { EYELET, KNEE, KNEEL, LACE, LOOP_LONG, laceArt, loopArt, kneelAt, kneelBones, kneelLegs, sitLegs } from './boyLegs';
import { goatAt, goatBones, goatPieces, type Goat } from './goatKid';
import { BLUE, CHEST, CREAM, FELT, RED, SASH, jacket, looseEnd, sash, sashEnd, shoe, shoeArt, trousers, vest, wound } from './kurdish2';

const STANCE: Stance<SuitPose> = { deg: 20, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-42, 85, 0], e: [-86, 52, 14], h: [-84, 4, 40], hand: 'rest' }, { s: [42, 85, 0], e: [98, 98, -8], h: [118, 58, 20] }],
  legs: [[[-22, 138, 0], [-27, 168, 8], [-26, 199, 12]], [[22, 138, 0], [34, 168, 6], [40, 199, 4]]], feet: [{ yaw: 14 }, { yaw: 40 }],
  head: { turn: 4, tilt: 4, gaze: [0, 0] },
} };
const FRAME = new Frame(STANCE, [0], []), BODY0: Pose = { px: 0, py: 0, roll: 0, bend: 0, bend2: 0, tall: 1, press: 0, twist: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** All of him in one pose: the trunk, his hands. */
const pose = (body: Pose, h0: Reach, h1: Reach): Pose => reach(FRAME, { ...BODY0, ...body } as Record<string, number>, [h0, h1]);
/** His father's turban, on him: how it is wound; its top is where the goat stands. */
const WOUND = { crown: [-101, [69, 46, 67], -5, 0], low: [-42, [70, 20, 68], -9, 1], one: [-60, [88, 25, 84], -7, 12], two: [-69, [88, 25, 84], -5, -11], top: [-94, [79, 22, 76], -8, 6] } as Parameters<typeof wound>[1];
const peak = (x: number) => -101 - 46 * Math.sqrt(Math.max(0, 1 - (x / 69) ** 2)) + 1, STANDS = { by: 'lg', is: 0 };
/** His cheeks, full of the breath he holds. */
const FULL = { by: 'full', d: (_p: V3, x: number, y: number): V3 => { const n = Math.exp(-(((y - 30) / 17) ** 2)); return [Math.sign(x) * 6.5 * n * soft((Math.abs(x) - 12) / 34), 0, 0]; } };
/** From how far up a heel his foot is drawn standing on its toes. */
const TIP = 34;
/** How deep his turban is at a place of its drawing. */
const deepHat = (x: number, y: number) => 70 * (1 - (x / 104) ** 2 - ((y + 76) / 100) ** 2);
/** The end that hangs down behind his ear. */
const END: P3[] = [[-50, -44, -34], [-60, -28, -38], [-64, -10, -39], [-66, 6, -39], [-66, 22, -38]];

const O = 3, LOOP = 12, G = 183;

// ---------- where the goat stands
type Spot = 'floor' | 'top' | 'knee' | 'shoulder';
interface Perch extends Omit<Goat, 'at' | 'hoof'> { /** Its body from the middle of its hooves. */ body: P2; /** On what each hoof is, and where there. */ hoof: [Spot, number, number?][] }
function spot({ P, F, C }: Now, [on, x, y = 0]: [Spot, number, number?]): P2 {
  if (on === 'floor') return [x, G + y];
  // (all of him is pressed down and drawn out against the floor, after his bones)
  const pressed = ([a, b]: ArrayLike<number> & Iterable<number>): V3 => [P.pelvis[9] + (a - P.pelvis[9]) * (1 + C.press * 0.7), G - C.up + (b - G + C.up) * (1 - C.press), 0];
  const at = pressed(on === 'top' ? place(P.hat, F.rests.hat, [F.inHead([0, 0, 0])[0][0] + x, F.inHead([0, peak(x), 0])[0][1], deepHat(x, peak(x))]) : on === 'knee' ? place(P.kneel, [0, 0, 0], [KNEE[0], KNEE[1], 0]) : place(P.upper1, F.rests.upper1, F.arms[1][0]));
  return on === 'top' ? [at[0], at[1] + y] : [at[0] + x, at[1] + y];
}
const PERCH: Perch[] = [
  // 0: on the floor beside him, looking up at it
  { way: -1, up: 4, neck: 24, head: 22, ears: [0.7, 0.7], tail: 10, eye: 'wide', body: [0, -45], hoof: [['floor', 106], ['floor', 98], ['floor', 134], ['floor', 127]] },
  // 1: up him: its hind legs on his knee, its front ones on his shoulder
  { way: -1, up: 44, arch: -6, neck: 6, head: -10, ears: [0.9, 0.9], tail: 30, eye: 'proud', body: [34, -34], hoof: [['shoulder', 36, -29], ['shoulder', 27, -30], ['knee', 15, 5], ['knee', -3, 3]] },
  // 2: at the very top, on its hind legs, for the view
  { way: 1, up: 66, arch: 4, neck: -20, head: 22, ears: [1, 1], tail: 30, eye: 'proud', body: [8, -48], hoof: [['top', 56, -56], ['top', 50, -76], ['top', -6], ['top', 6]] },
  // 3: up there, all four on one spot, as if nobody were under it
  { way: -1, up: 0, arch: 8, neck: 12, head: 8, ears: [0.4, 0.4], tail: 20, eye: 'proud', body: [0, -47], hoof: [['top', -14], ['top', -21], ['top', 17], ['top', 10]] },
  // 4: beside him on the floor again, its nose at his
  { way: -1, up: 20, neck: 22, head: 6, ears: [0.9, 0.9], tail: 26, eye: 'open', body: [0, -56], hoof: [['floor', 112], ['floor', 104], ['floor', 139], ['floor', 131]] },
];
function goat(q: Now, k: number): void { if (k < 0) { q.p.gs = -1; return; } const g = PERCH[k], H = g.hoof.map((h) => spot(q, h)), m: P2 = [(H[2][0] + H[3][0]) / 2, (H[2][1] + H[3][1]) / 2], c: P2 = k === 2 ? m : [H.reduce((a, h) => a + h[0], 0) / 4, H.reduce((a, h) => a + h[1], 0) / 4]; goatAt(q, { size: 0.78, ...g, at: [c[0] + g.body[0], c[1] + g.body[1]], hoof: H }); }

/** A foot up on its toes: his ankle is as high as the pose lifts it (y below 0), its toes stay on the floor. */
function tiptoe({ C, P, p, F }: Now, i: number): void {
  const on = C[`heel${i}`] > TIP; p[`tip${i}`] = on ? 1 : 0; if (on) P[`ball${i}`] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [F.toe[i][0] + C[`x${i}`] + C.go, F.toe[i][1] - C.up, F.toe[i][2]]);
}
/** The two laces, from his shoe to his fingers. */
function laces({ P, F, L }: Now): void {
  const HELD = [22, 26];
  const a = place(P.kneel, [0, 0, 0], [EYELET[0], EYELET[1], 0]);
  ([0, 1] as const).forEach((i) => { const [, e, w] = F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]), b = place(P[`hand${i}`], F.rests[`hand${i}`], [w[0] + ((w[0] - e[0]) / l) * HELD[i], w[1] + ((w[1] - e[1]) / l) * HELD[i], w[2]]); L[`lace${i}`] = Array.from({ length: 6 }, (_, j): V3 => { const u = j / 5; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 9 * Math.sin(Math.PI * u) * (1 - u), 0]; }); });
}
/** His waistcoat's shoulder, over an arm that reaches across him: its armhole, with the same worked border. */
const ARMHOLE = soften([[-17, 62], [-19, 76], [-27, 90], [-43, 101], [-66, 106]], 8);
const armCap = (vest: string) => inside(poly([...ARMHOLE, [-90, 104], [-90, 40], [-17, 40]]), vest) + line(poly(ARMHOLE, false), BLUE.ink!, 6.6) + line(poly(ARMHOLE, false), RED.c, 4);

const beats: Move[] = [];

export const kurdishBoy2: Costume = {
  id: 'kurdishBoy2', who: { body: 2, skin: 2, hair: 1, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  chains(F) {
    const [[x, y]] = F.body(SASH.pt(50, 124, 3)), hang = (dx: number, len: number, lean: number): V3[] => [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 3 + len * t, 0]);
    return {
      end: { on: 'hat', s: { pts: F.inHead(...END).map(flat), firm: [18, 12], keep: 0.4, most: 0.7, weight: 420, broad: true } },
      endA: { on: 'waist', s: { pts: hang(6, 30, 9), firm: [16, 9], keep: 0.32, most: 0.5, weight: 400, broad: true } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  own: (F) => ({ hat: { on: 'head', at: F.inHead([0, -54, 0])[0] }, ...goatBones(), ...kneelBones }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(50, 124, 3)), dS = deepLathe(SASH, v), W: [number, number, number] = [18.5, 17, 15];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    // (an arm lies behind his waistcoat; on one knee it is drawn once more from above the elbow, over the leg it reaches across)
    const over = (is: 0 | 1, i: 0 | 1, L: (Piece | Art)[]): Piece[] => i ? L as Piece[] : L.map((p) => { const a = p as Art, by = { by: 'over', is }; return { ...a, name: is ? `${a.name}up` : a.name, when: a.when ? { ...a.when, and: by } : by } as Piece; });
    const arm = (i: 0 | 1, is: 0 | 1 = 0): Piece[] => [...over(is, i, k.hand(i, { side: 1 })), ...over(is, i, [...inkArm(k, i, W, BLUE)]), k.arm(i, W, BLUE, { band: [2.4, 10], ...(i ? {} : is ? { name: `arm${i}up`, when: { by: 'over', is: 1 } } : { when: { by: 'over', is: 0 } }) }), ...over(is, i, [elbowFolds(k, i, 13, BLUE.ink!, bend(i)) as Art, ...cuffLine(k, i, 13.6, BLUE) as Art[], clothCuff(k, i, { tone: CREAM, trim: RED.c, w: [13.4, 16.6], long: 10, band: { tone: RED, w: 16, long: 6.5 } }) as Art])];
    const down = kneelLegs(k, F, { by: 'lg', is: 1 }), up = (...L: Piece[]): Piece[] => L.map((p) => ({ ...(p as Art), when: STANDS }));
    // (his foot: flat, or up on its toes)
    const foot = (i: 0 | 1): Piece[] => { const by = `tip${i}`, H = F.pose; return [{ ...(shoe(k, i) as Art), when: { ...STANDS, and: { by, is: 0 } } }, ...(k.still ? [] : [{ name: by, svg: shoeArt(v, H.legs[i][2], (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), F.stance.ball ?? 17, RED.c, true), on: `ball${i}`, cell: 9, when: { ...STANDS, and: { by, is: 1 } } } as Art])]; };
    return [
      ...k.floor({ rx: 88 }), ...(k.still ? [] : [k.hang('end', looseEnd(END.map((p) => F.home.at(p)), [16, 25]), { cell: 6, placed: true })]), ...arm(1), ...arm(0), ...foot(t.far), ...up(t.leg(t.far), t.cuff(t.far)), ...foot(t.near), ...up(t.leg(t.near), t.cuff(t.near)), ...(k.still ? [] : down.back),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(CHEST, v), morph: [k.breath()], cell: 8 },
      { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 6, ky + 3], [kx + 15, ky + 33]], [5, 11])), ...sitLegs(F, { by: 'lg', is: 2 }), ...down.foot, k.ribbon('lace1', laceArt(), { long: LACE, wide: 7, n: 6, cols: 16, when: { by: 'lg', is: 1 }, always: true }), ...k.hand(1, { side: 1 }).map((a) => ({ ...a, name: `${a.name}up`, when: { ...a.when!, and: { by: 'over', is: 1 } } })), ...down.front, k.ribbon('lace0', loopArt(), { long: LOOP_LONG, wide: 20, n: 6, cols: 16, when: { by: 'lg', is: 1 }, always: true }), ...arm(0, 1), { name: 'cap', svg: armCap(vest(k, f)), on: (p: number[]) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8, when: { by: 'over', is: 1 } } as Art]),
      HEAD, ...(k.still ? [] : goatPieces()),
    ];
  },
  head(f, v, k) {
    const q = wound(v, WOUND, 1.3);
    return [
      { name: 'face', svg: (s) => bareFace(f, v, s), deep: bareDeep(v), on: 'head', cell: 6, morph: [...acting(mouthAt(v.deg)), FULL] },
      { name: 'shade', svg: `<g opacity=".3">${inside(HEAD_D, `<g transform="translate(3 9)">${q.edge}</g>`)}</g>`, deep: bareDeep(v), on: 'head', cell: 14 },
      { name: 'hat', svg: q.back, deep: deepHat, on: 'hat', cell: 14 },
    ] as Art[];
  },
  play: {
    open: O, loop: LOOP, base: { hat: 0, hatr: 0, hats: 0, gk: 0, lg: 0, full: 0 }, beats, lag: { hat: 0, hatr: 0.03, hats: 0, gk: 0, lg: 0, full: 0.03 }, breaths: 4,
    faces: {
      warm: { xp: 'happy', gaze: [0.05, 0], act: { mouth: 'smile' } }, up: { xp: 'happy', gaze: [0.1, -1], act: { mouth: 'cheer' } }, side: { xp: 'happy', gaze: [1, -0.25], act: { mouth: 'flat' } }, rock: { xp: 'happy', gaze: [0, -1], act: { mouth: 'flat' } }, nose: { xp: 'happy', gaze: [0.8, 0.1], act: { mouth: 'smile' } },
    },
    mood: [[0, 'warm'], [6, 'side'], [9, 'up'], [10, 'rock'], [11, 'nose']],
    hands: [[[0, 'open'], [6, 'fist'], [9, 'open'], [10, 'flat'], [11, 'open']], [[0, 'open'], [6, 'fist'], [9, 'open'], [10, 'flat'], [11, 'open']]],
    will({ C, P }) {
      const m = P.hat, a = (C.hatr * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), wide = 1 + C.hats * 0.55, high = 1 - C.hats, h = C.hat + 40 * C.hats;
      P.hat = mat([0, 1, 2].flatMap((i) => [(m[i * 3] * c + m[i * 3 + 1] * s) * wide, (-m[i * 3] * s + m[i * 3 + 1] * c) * high, m[i * 3 + 2]]), [m[9] + m[1] * h, m[10] + m[4] * h, m[11]]);
    },
    own(q) { q.p.full = q.C.full; q.p.lg = Math.round(q.C.lg); q.p.over = q.p.lg === 1 ? 1 : 0; for (const i of [0, 1]) tiptoe(q, i); kneelAt(q.P, q.p.lg === 2); q.p.dent = Math.round(q.C.gk) === 1 ? 1 : 0; laces(q); onFloor(q, 'endA', 1, 8); goat(q, Math.round(q.C.gk)); },
  },
  film: { bg: 'CFE59A', at: [20, -40], high: 560 },
};
export const TEST = { pose, soft, fill, leaf, soften, KNEEL };
