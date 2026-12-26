// THE ELEPHANT, round 2 film (design: elephantC.ts, the four poses passed 2026-12-25). Story in one line: the trunk wants the date
// he offers the guest. He stands proud with a date on his palm; the trunk sniffs at it, hides when he looks; snatches it; he is
// caught empty-handed; the trunk bows and offers the date to us while he folds his arms; he laughs, lifts his ear like a tent
// flap and welcomes us in; the loop starts again with a new date from behind the ear. The trunk moves first, he reacts late.
import { Lathe, View, fill, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Piece, type Pose } from '../kit/build';
import { Frame, soft, turned, grown, type Stance, type SuitPose } from '../kit/frame';
import { reach } from '../kit/real';
import { mat, type V3 } from '../../rig/skeleton';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, clothCuff, legTube, padFoot, pinch } from '../kit/parts';
import { COSTUME_KIT } from '../../figure';
import { SLATE, SHELL, dateArt, earArt, earPts, flapArt, trunkArt, type Idea } from './elephantC';

// (festival elephant, 26 Dec: a lighter warm blue-grey hide, a crimson cloth with a gold edge over his back and shoulders, a browband)
const I: Idea = { ...SLATE, hide: { c: '#97A9B5', sh: '#4A4250', op: 0.45, hi: '#DDEBF0', back: '#748692', ink: '#2E2630' } };
const LEG: Tone = { c: '#5E6E7C', sh: '#2E2832', op: 0.4, hi: '#9DB0BE', back: '#4E5C68', ink: '#1E1820', inkW: 2 };
const CLOTH: Tone = { c: '#A8263C', sh: '#4E0C1A', op: 0.45, hi: '#E2566C', ink: '#3A0812' }, GOLD = '#E9B94C', GOLDS = '#8A5A12';
/** The robe, shorter (his knees show) and a little narrower at the hem than the still's pear. */
const TORSO = new Lathe([[48, 30, 28], [60, 50, 46, 0, 0], [80, 64, 58, 0, 3], [104, 78, 68, 0, 8], [128, 92, 77, 0, 12], [146, 98, 80, 0, 12], [156, 96, 78, 0, 10], [163, 88, 72, 0, 8], [168, 74, 60, 0, 6], [171.5, 54, 44, 0, 4], [173.5, 30, 24, 0, 3], [174.5, 0, 0, 0, 2]]);
/** The cloth's lower edge: shallow at his chest, deep over his back, in soft scallops. */
const capeY = (th: number) => 96 + 30 * (1 - Math.cos((th * Math.PI) / 180)) / 2 + 5 * Math.abs(Math.sin((th * Math.PI) / 30));
function capeArt(v: View): { cloth: string; trim: string; tass: string } {
  const top: P2[] = [], bot: P2[] = [];
  for (let th = -180; th <= 180; th += 6) { top.push([th, 52]); bot.push([th, capeY(th)]); }
  const shape = TORSO.patch([...top, ...bot.reverse()], v);
  const band = (y0: (th: number) => number, y1: (th: number) => number) => { const a: P2[] = [], b: P2[] = []; for (let th = -180; th <= 180; th += 6) { a.push([th, y0(th)]); b.push([th, y1(th)]); } return TORSO.patch([...a, ...b.reverse()], v); };
  const edge = band((th) => capeY(th) - 5, (th) => capeY(th) + 1.5), inner = band((th) => capeY(th) - 12, (th) => capeY(th) - 10), neck = band(() => 55, () => 61);
  // (our own pattern: small gold lozenges in a row above the edge, and dots between)
  const dia = Array.from({ length: 30 }, (_, i) => -174 + i * 12).filter((th) => TORSO.face(th, capeY(th) - 20, v) > 0.15).map((th) => TORSO.decal(th, capeY(th) - 20, [[0, -5], [4.5, 0], [0, 5], [-4.5, 0]], v)).join('');
  const dots = Array.from({ length: 30 }, (_, i) => -168 + i * 12).filter((th) => TORSO.face(th, capeY(th) - 20, v) > 0.15).map((th) => TORSO.decal(th, capeY(th) - 20, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v)).join('');
  const cloth = mass([shape], CLOTH, { dx: -4, dy: -5 }) + fill(dots, '#F3D27E') + fill(dia, GOLD) + line(shape, CLOTH.ink!, 2);
  const trim = fill(edge, GOLD) + fill(inner, GOLD, ' fill-opacity=".85"') + fill(neck, GOLD) + line(edge, GOLDS, 1.2);
  // (tassels on the visible half: a gold cap and a crimson drop)
  const tass = Array.from({ length: 24 }, (_, i) => -172.5 + i * 15).filter((th) => TORSO.face(th, capeY(th), v) > 0.08).map((th) => {
    const [x, y] = v.at(TORSO.pt(th, capeY(th) + 1, 1.5)), d = poly(soften([[x - 2.6, y], [x + 2.6, y], [x + 3.4, y + 7], [x + 1.5, y + 11], [x - 1.5, y + 11], [x - 3.4, y + 7]], 4)), cap = poly(oval(x, y + 1, 3, 2.5, 10));
    return fill(d, GOLD) + fill(poly(soften([[x - 0.8, y + 3], [x + 1, y + 3], [x + 1.1, y + 10], [x - 0.9, y + 10]], 2)), GOLDS, ' fill-opacity=".45"') + line(d, GOLDS, 1.1) + fill(cap, CLOTH.c) + line(cap, CLOTH.ink!, 1);
  }).join('');
  return { cloth, trim, tass };
}
// ---------- the stance: the proud rest of the still (weight on his near leg, belly forward, the date on his palm)
const STANCE: Stance<SuitPose> = { deg: -30, pose: { still: true, xp: 'happy', post: { hip: 18, chest: -12, hips: -0.12, shoulders: 0.08 },
  arms: [{ s: [-50, 78, 0], e: [-176, 70, 10], h: [-128, 112, 10] }, { s: [50, 74, 0], e: [92, 116, 30], h: [142, 104, 58] }],
  legs: [[[-34, 152, 2], [-52, 176, 14], [-66, 199, 6]], [[34, 152, 0], [38, 176, 8], [40, 199, 0]]], feet: [{ yaw: 26, heel: 10 }, { yaw: 14 }],
  head: { x: 0, turn: 2, tilt: 8, gaze: [0, 0.05] } } };

// ---------- the trunk: a chain of 16 links on the head, drawn straight up, laid every frame at a heading per link (screen degrees)
const ROOT: P3 = [14, -64, 80], TB = 45, TL = 20, N = 16, CB = Math.cos((TB * Math.PI) / 180), SB = Math.sin((TB * Math.PI) / 180);
const TRUNK: P3[] = Array.from({ length: N + 1 }, (_, i): P3 => [ROOT[0] + CB * TL * i, ROOT[1] + SB * TL * i, ROOT[2]]);
/** Where the held date lies on the straight trunk as drawn (screen x, y). */
const DREST = (v: View): [number, number] => { const hd = Math.atan2(SB, CB * v.c), Ld = TL * Math.hypot(SB, CB * v.c), r0 = v.at(ROOT), tl = N * Ld + 24; return [r0[0] + Math.cos(hd) * tl, r0[1] + Math.sin(hd) * tl]; };
const SHAPE = {
  rest: [-4, 2, 16, 44, 74, 80, 56, 24, 4, -2, -4, -14, -40, -40, 10, 60],
  creep: [-4, 2, 16, 44, 74, 80, 56, 24, 4, -2, 12, 42, 76, 106, 128, 146],
  hide: [-4, 4, 14, 28, 44, 56, 60, 54, 40, 22, 4, -14, -32, -48, -60, -66],
  // (26 Dec: held high and out to the side, clear of his chest)
  held: [-4, -24, -48, -66, -74, -72, -62, -48, -34, -24, -20, -24, -36, -56, -80, -96],
  bow: [-4, 2, 16, 34, 40, 30, 16, 6, 0, -4, -6, -16, -44, -80, -110, -130],
  offer: [-4, -20, -45, -70, -90, -100, -90, -64, -30, 6, 36, 58, 70, 76, 78, 78],
  // (watching the tossed date fall to us: up, over, the tip hanging down towards the lower right)
  watch: [-4, -14, -30, -46, -58, -64, -62, -54, -42, -28, -14, -2, 8, 16, 22, 26],
};
/** Where his near wrist is in the welcome (the still's), so the flap drawn for it follows the fist from there. */
const WELCOME_ARM = { s: [50, 72, 0] as P3, e: [112, 20, 30] as P3, h: [126, -54, 40] as P3 };
const WW = { at: [0, 0, 0] as V3, root: [0, 0, 0] as V3 };
const TS = { t: -1, h: [] as number[], v: [] as number[] };
/** The tassels' lag: a spring chasing the body's sideways place; their swing is how far behind it they are. */
const TSW = { t: -1, y: 0, v: 0, s: 0 };
const tass = (d: number) => (_p: V3, _x: number, _y: number): V3 => [d * 6, -1.2, 0];
const TURN = 36;

// ---------- the poses (channels; arm angles as the stills measured them)
const REST_ARMS = { a0: 179.6, b0: 53.2, a1: 34, b1: -12.4 };
/** Caught: knees give, shoulders up to his ears, head dropped to the empty palm, the far hand rising. */
const CAUGHT: Pose = { px: 16, py: 8, roll: -3, bend: -6, bend2: -8, tall: 0.98, press: 0.05, hy: 10, hr: 6, hp: -4, s0: -14, s1: -14, a0: 157.5, u0: 56.1, b0: -112.3, f0: 26.8, a1: 66, u1: 46.4, b1: -4, f1: 22.3, esp: 1, tc: 0, tg: 1 };
/** The trunk's bow: he leans back, arms folded, one brow up, eyes on the trunk. */
const BOW: Pose = { px: -18, py: -2, roll: 4, bend: 12, bend2: 12, tall: 1.02, press: 0, hy: 18, hr: -14, hp: 10, s0: -4, s1: -4, a0: 139.1, u0: 56.7, b0: -8, f0: 114, a1: 119.7, u1: 56.2, b1: 194.1 - 360, f1: 74.2, esp: 0 };
/** The welcome: his fist lifts the ear by its edge, the other arm opens wide. */
const WELCOME: Pose = { px: 10, py: -4, roll: -2, bend: 4, bend2: 8, tall: 1.02, hy: 6, hr: -2, hp: 6, s0: 0, s1: -4, a0: 189.4 + 360 - 360, u0: 51.1, b0: 189.4 - 360, f0: 34.8, a1: -56.4, u1: 69.9, b1: 275.4 - 360, f1: 60.8 };

const LOOP = 9.0;
// (26 Dec, take 2: the opening in 2.1 s with three bodies, the laugh 0.85 s with the arms thrown wide, the offer on one foot)
const T = { sniff: 0.3, look: 0.72, hide: 1.3, back: 1.86, snatch: 2.12, grab: 2.3, caught: 2.58, bow: 3.7, fold: 3.85, laugh: 5.25, reach: 6.1, lift: 6.45, toss: 7.6, down: 7.75, let: 7.99, home: 8.2 };
const FRAME = new Frame(STANCE, [0], []);
const Z: Pose = { roll: 0, bend: 6, bend2: 6, twist: 0, px: 0, py: 0, tall: 1.02, press: 0, hp: 8, hy: 0, hr: 0, x0: 0, y0: 0, x1: 0, y1: 0, heel0: 0, heel1: 0 };
const fix = (P: Pose, b0?: number, b1?: number): Pose => ({ ...P, ...(b0 !== undefined ? { b0: (P.b0 as number) + b0 } : {}), ...(b1 !== undefined ? { b1: (P.b1 as number) + b1 } : {}) });
/** Tall and proud, the date held up high, admiring it. */
const ADMIRE: Pose = reach(FRAME, { ...Z, roll: -14, px: -18, tall: 1.2, py: -14, hy: -10, hr: 18, x0: -34, x1: 26, heel1: 12 }, [{ at: [-104, 20], z: 30, on: 'world' }, { at: [150, -40], z: 60, on: 'world' }]) as Pose;
/** Twisted round to look the wrong way, the date at his side. */
const WRONG: Pose = reach(FRAME, { ...Z, roll: 18, px: 26, twist: 40, tall: 1.12, py: -8, hy: -60, hr: 8, x0: -14, y0: -26, heel0: 16, x1: 44 }, [{ at: [-150, -30], z: 40, on: 'world' }, { at: [100, 74], z: 30, on: 'world' }]) as Pose;
WRONG.b0 = (WRONG.b0 as number) - 360;
/** The date hidden behind his back, leaning right over to see where the trunk went. */
const PEEK: Pose = reach(FRAME, { ...Z, roll: -24, bend: 14, px: -36, tall: 1.08, py: 0, hy: 22, hr: -8, x0: -54, x1: 26, y1: -30, heel1: 16 }, [{ at: [-136, 10], z: 30, on: 'world' }, { at: [56, 112], z: -70, on: 'world' }]) as Pose;
/** Relieved, the date out front again: the trunk's moment. */
const RELIEF: Pose = reach(FRAME, { ...Z, roll: 4, px: 6, tall: 1.04, hy: 0, hr: 2, x0: -16, x1: 22 }, [{ at: [-96, 60], z: 40, on: 'world' }, { at: [112, 44], z: 40, on: 'world' }]) as Pose;
/** The laugh: rocked back on one heel, both arms thrown wide (the still), and the rock the other way. */
const LAUGH1: Pose = reach(FRAME, { ...Z, roll: 22, px: 14, tall: 1.14, py: -8, hy: -30, hr: 24, x0: -56, x1: 24, heel0: 14 }, [{ at: [-138, -6], z: 30, on: 'world' }, { at: [178, 10], z: 20, on: 'world' }]) as Pose;
if ((LAUGH1.b0 as number) > 180) LAUGH1.b0 = (LAUGH1.b0 as number) - 360;
Object.assign(LAUGH1, { a1: 26, u1: 64, b1: 0, f1: 64 });
const LAUGH2: Pose = reach(FRAME, { ...Z, roll: 12, px: 2, tall: 1.08, py: 0, hy: -24, hr: 18, x0: -56, x1: 24, y1: -18, heel1: 12 }, [{ at: [-130, 8], z: 30, on: 'world' }, { at: [170, 36], z: 20, on: 'world' }]) as Pose;
if ((LAUGH2.b0 as number) > 180) LAUGH2.b0 = (LAUGH2.b0 as number) - 360;
Object.assign(LAUGH2, { a1: 36, u1: 64, b1: 12, f1: 64 });
/** The offer's body: leaning forward on one foot, the back foot up. */
const OFFER = { roll: -20, px: -34, tall: 1.14, py: -12, hy: 4, hr: -10, x0: -30, x1: 40, y1: -36, heel1: 20 };
const beats: Move[] = [
  // (1: tall and proud, the date held high; the trunk starts to creep)
  { at: 0.0, in: 0.28, feel: 'soft', to: { ...ADMIRE }, lag: { a1: 0.02, b1: 0.05, hy: 0.04, hr: 0.06, px: 0.05 } },
  { at: T.sniff, in: 0.4, feel: 'drift', to: { tc: 0.7 } },
  // (2: he twists round to look the wrong way; the trunk sneaks in behind him)
  { at: T.look, in: 0.2, feel: 'snap', to: { ...WRONG, tc: 0.95 }, lag: { hy: 0, hr: 0.03, twist: 0.04, px: 0.06, a1: 0.05, b1: 0.08, tc: 0.1 } },
  // (3: something felt: the date goes behind his back and he leans over to look; the trunk is up and innocent)
  { at: T.hide, in: 0.24, feel: 'snap', to: { ...PEEK, tc: 0, th: 1 }, lag: { hy: 0, hr: 0.04, px: 0.05, b1: 0.03, tc: 0.02, th: 0.02 } },
  { at: T.hide + 0.3, in: 0.16, feel: 'soft', to: { hy: 30, hr: -4, px: -42 } },
  // (4: nothing there: relieved, the date out front again; the trunk drifts down behind him)
  { at: T.back, in: 0.16, feel: 'pop', to: { ...RELIEF }, lag: { px: 0.04, b1: 0.03 } },
  { at: T.back - 0.1, in: 0.3, feel: 'soft', to: { th: 0, tc: 0.3 } },
  // (the snatch: down, grab, up and away with it, all in a breath)
  { at: T.snatch, in: 0.16, feel: 'snap', to: { tc: 1 } },
  { at: T.grab, in: 0.22, feel: 'snap', to: { tc: 0, tg: 1 } },
  { at: T.grab + 0.03, in: 0.16, feel: 'snap', to: { hy: -8, roll: 4, px: -12, s1: -10, a1: 46 }, lag: { hy: 0, s1: 0.02, roll: 0.05, px: 0.07, a1: 0.03 } },
  // (the snatch yanks him after it: one big stumbling step, the free foot high, the body thrown over it)
  { at: T.grab + 0.06, in: 0.2, feel: 'snap', to: { px: 40, roll: 8, tall: 1.04, y1: -20, heel1: 24, x1: 84, x0: 22 }, lag: { y1: 0, heel1: 0, x1: 0.03, px: 0.04, roll: 0.06 } },
  // (late, he notices: knees give, a little hop of shock, the ears spread wide)
  // (thud: the foot lands far out, he sinks into it, the belly swings on; then the other foot drags in after him)
  { at: T.caught, in: 0.14, feel: 'snap', to: { ...CAUGHT, px: 70, py: 16, press: 0.14, y1: 0, heel1: 0, x1: 70, x0: 34 }, lag: { esp: 0.06, a0: 0.05, b0: 0.08, py: 0, press: 0, x1: 0, hy: 0.05, hr: 0.07 } },
  { at: T.caught + 0.22, in: 0.18, feel: 'soft', to: { y0: -24, heel0: 12, x0: 50, py: 6, press: 0.06 } },
  { at: T.caught + 0.4, in: 0.14, feel: 'snap', to: { y0: 0, heel0: 0, py: 10, press: 0.09 } },
  { at: T.caught + 0.56, in: 0.3, feel: 'soft', to: { press: 0.05, py: 8 } },
  // (the trunk bows and offers the date to us; he steps back, folds his arms, one brow up)
  { at: T.bow, in: 0.42, feel: 'pop', to: { tg: 0, tb: 1 } },
  { at: T.bow - 0.3, in: 0.3, feel: 'soft', to: { a0: 176, b0: -60, s0: -4, a1: 60, b1: -172, s1: -4, y0: -40, heel0: 18, x0: 30, px: 80, py: 0, press: 0, tall: 1.04 }, lag: { b0: 0.03, b1: 0.05, y0: 0, px: 0.05 } },
  // (offended: arms fold, he turns his back half on the trunk and STAMPS, the hips swung over to the other side)
  { at: T.fold, in: 0.22, feel: 'snap', to: { ...BOW, hy: -16, hp: 4, twist: -18, px: -34, py: 5, press: 0.13, x0: -64, y0: 0, heel0: 0, x1: -22 }, lag: { esp: 0, a0: 0.04, a1: 0.12, b0: 0.08, b1: 0.02, x1: 0.06, hy: 0.06, hr: 0.08 } },
  { at: T.fold + 0.24, in: 0.24, feel: 'soft', to: { py: -2, press: 0 } },
  // (the trunk leans round after him; he glances, then turns away again with a second stamp, further)
  { at: T.fold + 0.62, in: 0.16, feel: 'soft', to: { hy: 12, hr: -4, twist: -4, px: -42, y1: -32, heel1: 16 }, lag: { hy: 0, hr: 0.03, px: 0.06, y1: 0.06 } },
  { at: T.fold + 0.84, in: 0.18, feel: 'snap', to: { hy: -28, hr: 8, hp: 2, twist: -30, px: -46, roll: 7, py: 5, press: 0.12, y1: 0, heel1: 0, x1: -36 }, lag: { hy: 0.04, hr: 0.06, px: 0, py: 0, press: 0 } },
  { at: T.fold + 1.06, in: 0.26, feel: 'soft', to: { py: -2, press: 0 } },
  // (he cannot keep it in: rocked back on one heel, both arms thrown wide, then rocking from foot to foot)
  { at: T.laugh - 0.04, in: 0.12, feel: 'soft', to: { a0: LAUGH1.a0, a1: LAUGH1.a1, b0: LAUGH1.b0, b1: LAUGH1.b1 } },
  { at: T.laugh, in: 0.18, feel: 'pop', to: { ...LAUGH1, twist: 0, hp: 14 }, lag: { hy: 0.04, hr: 0.06 } },
  { at: T.laugh + 0.3, in: 0.18, feel: 'soft', to: { ...LAUGH2 }, lag: { px: 0, roll: 0.04 } },
  { at: T.laugh + 0.5, in: 0.18, feel: 'soft', to: { ...LAUGH1 }, lag: { px: 0, roll: 0.04 } },
  { at: T.laugh + 0.7, in: 0.12, feel: 'soft', to: { ...LAUGH2, heel0: 0, y0: 0 } },
  // (his near fist goes to the ear's edge; he lifts it like a tent flap and opens his other arm: come in)
  // (26 Dec: on the laugh the trunk swings up and over, clear of his chest)
  { at: T.laugh - 0.05, in: 0.3, feel: 'soft', to: { tb: 0, tw: 1 } },
  { at: T.reach, in: 0.3, feel: 'soft', to: { a1: REST_ARMS.a1 + 8, u1: 49.6, b1: 347.6 + 8 - 360, f1: 18.4, tb: 0, tw: 0, tf: 1 }, lag: { a1: 0, b1: 0.03 } },
  { at: T.lift, in: 0.3, feel: 'pop', to: { ...WELCOME, ...OFFER, elg: 1, elf: 1 }, lag: { elg: 0, elf: 0.08, a1: 0, b1: 0.03, a0: 0.06, b0: 0.1 } },
  { at: T.lift + 0.62, in: 0.2, feel: 'soft', to: { y1: -24, heel1: 14, px: -26, roll: -14 } },
  // (the trunk tosses its date to us; he lowers the ear and finds a new date behind it)
  // (he lets the ear go: it drops and swings on its root; his hand stays behind it and comes out with a new date)
  { at: T.down, in: 0.01, feel: 'soft', to: { elg: 0, esw: 1 } },
  { at: T.down + 0.02, in: 0.5, feel: 'pop', to: { esw: 0 } },
  { at: T.let, in: 0.3, feel: 'soft', to: { a1: REST_ARMS.a1 + 8, u1: 49.6, b1: 347.6 + 8 - 360, f1: 18.4 } },
  { at: T.down, in: 0.36, feel: 'soft', to: { a0: 179.6, u0: 90.5, b0: 53.2, f0: 58.8, elf: 0, hp: 8, bend: 6, bend2: 6, px: 0, py: 0, roll: 0, s1: 0 }, lag: { elf: 0 } },
  // (holding the new date out: up on one foot, the other leg kicked out behind for balance)
  { at: T.down + 0.04, in: 0.26, feel: 'pop', to: { px: 20, roll: -7, tall: 1.05, y0: -50, x0: -30, heel0: 34 }, lag: { y0: 0.02, x0: 0.04, px: 0, roll: 0.06 } },
  { at: T.toss - 0.06, in: 0.22, feel: 'snap', to: { tf: 0, tw: 1 } },
  // (the date flies up out of the picture: he looks up after it)
  { at: T.toss + 0.06, in: 0.16, feel: 'snap', to: { hr: 26, hy: -6 }, lag: { hr: 0.02 } },
  { at: T.home + 0.02, in: 0.4, feel: 'drift', to: { tw: 0 } },
  { at: T.home, in: 0.34, feel: 'soft', to: 'rest', near: true, lag: { a0: 0.02, b0: 0.05, x1: 0.04, x0: 0.04 } },
  { at: T.home + 0.06, in: 0.18, feel: 'soft', to: { y1: -10, heel1: 8 } },
  { at: T.home + 0.24, in: 0.16, feel: 'soft', to: { y1: 0, heel1: 0 } },
];

const ear = (d: number, wide: boolean, open = 1) => (v: View) => earArt(v, I, d, wide, false, open);
/** The ear spread: everything swings out and up round its root at his eye, the lobe furthest. */
const spread = (d: number) => (_p: V3, x: number, y: number): V3 => { const rx = d * 56, ry = -20, k = Math.min(1, Math.hypot(x - rx, y - ry) / 160); return [(x - rx) * 0.14, (y - ry) * 0.02 - 22 * k, 30 * k]; };

/** The ear let go: turned up and out round its root (eye height), so it falls back and swings. */
const swing = (d: number) => (_p: V3, x: number, y: number): V3 => { const rx = d * 56, ry = -58, a = -d * 0.75, c = Math.cos(a), s = Math.sin(a), X = x - rx, Y = y - ry; return [c * X - s * Y - X, s * X + c * Y - Y, 0]; };

export const elephantD: Costume = {
  id: 'elephantD.elephantD', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'FFE88F', at: [46, -60], high: 690 },
  own: (F) => ({ grip2: { on: 'world', at: [0, 0, 0] }, grip: { on: 'world', at: [0, 0, 0] }, tipd: { on: 'world', at: [DREST(F.view)[0] * F.view.c, DREST(F.view)[1], DREST(F.view)[0] * F.view.s] } }),
  chains(F) { return { trunk: { on: 'head', s: { pts: F.inHead(...TRUNK), firm: [60, 40], keep: 1 } } }; },
  body(f, F, k) {
    const v = F.view, L = F.pose.legs, LT = legTube([36, 36, 34, 28, 14]), D = L.map((q) => tube(LT.pts(q), LT.w, v, 9)), torso = TORSO.outline(v);
    const far = F.far, near = F.near, tdeep = deepLathe(TORSO, v), nearLeg = deepEgg([34, 176, 4], [38, 30, 32], v);
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#6E3424', inkW: 1.6 };
    const belly = [[1, 0.1], [0.78, 0.1], [0.56, 0.12]].map(([q, o]) => fill(TORSO.patch(soften([[-46 * q, 120 - 30 * q], [-70 * q, 140], [-60 * q, 166], [0, 178], [60 * q, 166], [70 * q, 140], [46 * q, 120 - 30 * q], [0, 112 - 30 * q]], 8), v), I.hide.hi as string, ` fill-opacity="${o}"`)).join('');
    const crease = [146, 164].map((y) => fill(TORSO.patch(soften([[-30, y], [-8, y + 3], [16, y + 2], [32, y - 1], [14, y + 1], [-8, y + 0.5]], 6), v), I.hide.sh as string, ' fill-opacity=".2"')).join('');
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, I.hide, I.nail.c, { toes: [[-16, 12], [0, 13], [16, 12]], long: 0.8 }));
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CLOTH, trim: GOLD, w: [19, 21], long: 8, back: 2, band: { tone: { c: GOLD, sh: GOLDS, op: 0.4, hi: '#FFF1B8', ink: GOLDS }, w: 21.5, long: 2.4 } });
    // (the ankle bands: crimson between two gold edges, low on each trouser leg, the same cloth as the shoulders)
    const mid3 = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3, seg = (Q: P3[], t0: number, t1: number, w0: number, w1: number) => { const K = v.at(Q[1]), A = v.at(Q[2]), l = Math.hypot(A[0] - K[0], A[1] - K[1]) || 1, nx = -(A[1] - K[1]) / l, ny = (A[0] - K[0]) / l, at = (t: number): P2 => v.at(mid3(Q[1], Q[2], t)); const p0 = at(t0), p1 = at(t1); return poly(soften([[p0[0] - nx * w0, p0[1] - ny * w0], [p0[0] + nx * w0, p0[1] + ny * w0], [p1[0] + nx * w1, p1[1] + ny * w1], [p1[0] - nx * w1, p1[1] - ny * w1]], 2)); };
    const ankle = (i: 0 | 1) => { const Q = L[i]; return mass([seg(Q, 0.3, 0.56, 26, 23)], CLOTH, { dx: -3, dy: -3 }) + fill(seg(Q, 0.27, 0.33, 27, 26.4), GOLD) + fill(seg(Q, 0.53, 0.59, 23.6, 23), GOLD) + [0.36, 0.43, 0.5].map((t) => fill(seg(Q, t - 0.012, t + 0.012, 3, 3), GOLD)).join(''); };
    // (the ears hold to the head at their root; spread by `esp`, the saffron face shown while spread)
    const ears = (d: number, nm: string) => [
      { name: nm, svg: ear(d, false)(v), on: 'head', cell: 8, morph: nm === 'earN' ? [{ by: 'esp', d: spread(d) }, { by: 'esw', d: swing(d) }] : [{ by: 'esp', d: spread(d) }], fade: `${nm}R` },
      { name: `${nm}M`, svg: ear(d, false, 2.3)(v), on: 'head', cell: 8, morph: nm === 'earN' ? [{ by: 'esp', d: spread(d) }, { by: 'esw', d: swing(d) }] : [{ by: 'esp', d: spread(d) }], fade: `${nm}M` },
      { name: `${nm}W`, svg: ear(d, true)(v), on: 'head', cell: 8, morph: [{ by: 'esp', d: spread(d) }], fade: `${nm}W` },
    ] as Piece[];
    // (the near ear lifted: the part round his fist follows the fist (`grip`), the root stays on the head; the saffron inside shows as it lifts)
    const G = F.rests[`hand${near}`] as V3, gx = (p: V3) => p[0] * v.c + p[2] * v.s, held = (p: V3): [string, number][] => { const w = soft(1 - Math.hypot(gx(p) - gx(G), p[1] - G[1]) / 150); return [['head', 1 - w], ['grip', w]]; };
    const dw = F.arms[near], dl = Math.hypot(dw[2][0] - dw[1][0], dw[2][1] - dw[1][1]) || 1, dc: P2 = [dw[2][0] + ((dw[2][0] - dw[1][0]) / dl) * 20 + 4, dw[2][1] + ((dw[2][1] - dw[1][1]) / dl) * 20 - 26];
    const Fw = new Frame({ ...STANCE, pose: { ...STANCE.pose, arms: [STANCE.pose.arms[0], WELCOME_ARM] } }, [0], [], F.reach); WW.at = Fw.rests[`hand${near}`] as V3; WW.root = F.inHead(ROOT)[0];
    const fw = v.at(Fw.wrist(near)), flapOn = (p: V3): [string, number][] => { const w = soft(1 - Math.hypot(gx(p) - fw[0], p[1] - fw[1]) / 170); return [['head', 1 - w], ['grip2', w]]; };
    // (the date held in the trunk's finger: drawn at the straight trunk's tip and carried by the trunk's own links, so it stays in the finger)
    const hd = Math.atan2(SB, CB * v.c), [tx, ty] = DREST(v);
    const cape = capeArt(v);
    // (the forehead piece rides the trunk's root, so it shows above his face whatever the trunk does: crimson band, gold edges, a gold lozenge)
    const tl = TL * Math.hypot(SB, CB * v.c), rr = v.at(ROOT), nx = Math.cos(hd), ny = Math.sin(hd), ux = ny, uy = -nx;
    const at = (d: number, w: number): P2 => [rr[0] + ux * d + nx * w, rr[1] + uy * d + ny * w], TWa = [30, 30, 30, 26, 23], wAt = (d: number) => { const t = (d / (N * tl)) * 12, k0 = Math.min(3, Math.floor(t)); return TWa[k0] + (TWa[k0 + 1] - TWa[k0]) * (t - k0); };
    const bandQ = (d0: number, d1: number) => poly(soften([at(d0, -wAt(d0) * 1.04), at(d0, wAt(d0) * 1.04), at(d1, wAt(d1) * 1.04), at(d1, -wAt(d1) * 1.04)], 3));
    const tb = bandQ(9, 21), m0 = at(15, 0), lz = poly([at(7.5, 0), at(15, 7.5), at(22.5, 0), at(15, -7.5)]), lzi = poly([at(11.5, 0), at(15, 3.5), at(18.5, 0), at(15, -3.5)]);
    const brow = mass([tb], CLOTH, { dx: -2, dy: -3 }) + fill(bandQ(7.5, 10.5), GOLD) + fill(bandQ(19.5, 22.5), GOLD) + [-22, 22].map((w) => fill(poly(oval(...at(15, w), 2.4, 2.4, 10)), GOLD)).join('') + fill(lz, GOLD) + line(lz, GOLDS, 1) + fill(lzi, CLOTH.c) + (m0 ? '' : '');
    const chainDate = `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(1.2) translate(${(-tx).toFixed(2)} ${(-ty).toFixed(2)})">${dateArt([tx, ty], (hd * 180) / Math.PI - 90)}</g>`;
    return [
      ...k.floor({ rx: 130 }),
      ...ears(far ? 1 : -1, 'earF'),
      { name: 'legFar', svg: mass([D[far]], LEG, { dx: -10, dy: -6, cast: [pinch(v, L[far])] }) + ankle(far), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], LEG, { dx: -10, dy: -6, cast: [pinch(v, L[near])] }) + ankle(near), on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      { name: 'body', svg: mass([torso], I.hide, { ...lit(shadeOf(TORSO, v, 0.36), 'cloth', I.hide), cast: [pinch(v, L[near])], inner: belly + crease }) + line(torso, I.hide.ink!, 2.2), deep: (x, y) => tdeep(x, y), on: (p) => { if (p[1] < 140) return F.trunk(p[1]); const u = Math.min(1, (p[1] - 140) / 64), wy = u * u * (3 - 2 * u); const Q = L[near], dl = (i: number) => { const [a, b] = [Q[i], Q[i + 1]], ux = b[0] - a[0], uy = b[1] - a[1], q = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy))); return Math.hypot(p[0] - a[0] - ux * q, p[1] - a[1] - uy * q); }, o = 1 - (1 - soft((Math.min(dl(0), dl(1)) - 12) / 40)) * wy;     return [...F.leg(near, p[0], p[1]).map(([b, w]): [string, number] => [b, w * (1 - o)]), ...F.trunk(p[1]).map(([b, w]): [string, number] => [b, w * o])]; }, cell: 6.5 }, foot(near),
      k.arm(far, [22, 20, 18], I.hide), cuff(far), ...k.hand(far, { tone }),
      { name: 'cape', svg: cape.cloth + cape.trim, deep: (x, y) => tdeep(x, y) + 3, on: (p) => F.trunk(Math.min(140, p[1])), cell: 7 },
      { name: 'tassels', svg: cape.tass, deep: (x, y) => tdeep(x, y) + 4, on: (p) => F.trunk(Math.min(140, p[1])), cell: 8, morph: [{ by: 'tswL', d: tass(-1) }, { by: 'tswR', d: tass(1) }] },
      { name: 'shade', svg: headShade(f, v, F.pose, 4, 13), on: 'chest', cell: 10 },
      'head',
      ...ears(far ? -1 : 1, 'earN'),
      { name: 'earL', svg: ear(far ? -1 : 1, false)(v), on: held, cell: 8, fade: 'earL' },
      { name: 'flap', svg: flapArt(v, I, Fw.wrist(near)), on: flapOn, cell: 8, fade: 'flap' },
      k.arm(near, [22, 20, 18], I.hide), cuff(near), ...k.hand(near, { tone }),
      { name: 'date', svg: dateArt(dc, 0.9), on: `hand${near}`, cell: 20, fade: 'dh' },
      { name: 'dateTip', svg: dateArt(DREST(v), 0), on: 'tipd', placed: true, cell: 20, fade: 'dt' },
      k.hang('dateC', chainDate, { chain: 'trunk', cell: 20, fade: 'dcb', deep: () => WW.root[2] - 1 }),
      k.hang('trunk', trunkArt(v, I, ROOT, Array(N).fill((Math.atan2(SB, CB * v.c) * 180) / Math.PI), false, TL * Math.hypot(SB, CB * v.c), true), { deep: () => WW.root[2], cell: 6, box: [-50, -130, 320, 320] }),
      { name: 'dateTipF', svg: dateArt(DREST(v), 0), on: 'tipd', placed: true, cell: 20, fade: 'df' },
      k.hang('brow', brow, { chain: 'trunk', cell: 8, deep: () => WW.root[2] + 2, box: [-50, -130, 320, 320] }),
      k.hang('dateCF', chainDate, { chain: 'trunk', cell: 20, fade: 'dcf', deep: () => WW.root[2] + 1 }),
    ];
  },
  head(f, v) {
    const HOOD = new Hood({ shell: SHELL, tone: I.hide, open: [49, 54, 8], rim: [51, 56, 8], rimTone: I.hide, lining: I.well, well: I.well });
    const [well, face, hood] = HOOD.pieces(f, v);
    const tusk = (d: number) => { const P = ([[d * 40, 40, 68], [d * 54, 42, 66], [d * 66, 30, 62], [d * 70, 18, 60], [d * 62, 22, 64], [d * 46, 30, 68]] as P3[]).map((p) => v.at(p)), Tk = poly(soften(P, 8)); return mass([Tk], I.nail, { dx: -3, dy: -3 }) + line(Tk, '#6A5A48', 1.6); };
    return [well, face, hood, { name: 'tusks', svg: tusk(-1) + tusk(1), on: 'head', cell: 9 } as Piece];
  },
  play: {
    loop: LOOP, base: { bend: 6, bend2: 6, hp: 8, tall: 1.02, esp: 0, tc: 0, th: 0, tg: 0, tb: 0, tf: 0, tw: 0, elg: 0, elf: 0, esw: 0 }, beats, lag: { esp: 0.03 },
    faces: {
      proud: { xp: 'happy', gaze: [0, 0.05], act: { mouth: 'smile' } },
      away: { xp: 'happy', gaze: [-1, -0.3], act: { mouth: 'smile' } },
      side: { xp: 'happy', gaze: [0.9, -0.5], act: { mouth: 'flat', lids: { l: [0.45, 0.5], r: [0.45, 0.5], arch: 0.5 } } },
      caught: { xp: 'wow', gaze: [0.9, 0.9], act: { mouth: 'oh' } },
      brow: { xp: 'happy', gaze: [1, -0.3], act: { mouth: 'flat', lids: { l: [0.5, 0.55], r: [0.15, 0.2], arch: 0.6 } } },
      laugh: { xp: 'excited', gaze: [0, -0.4], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      welcome: { xp: 'excited', gaze: [-0.1, 0.05], act: { mouth: 'cheer' } },
    },
    mood: [[0, 'proud'], [T.look - 0.04, 'away'], [T.hide - 0.04, 'side'], [T.back + 0.05, 'proud'], [T.caught - 0.04, 'caught'], [T.fold + 0.12, 'brow'], [T.laugh, 'laugh'], [T.lift + 0.1, 'welcome'], [T.home + 0.2, 'proud']],
    hands: [[[0, 'fist'], [T.caught, 'half'], [T.fold, 'half'], [T.lift, 'open'], [T.down + 0.22, 'fist']], [[0, 'flat'], [T.fold, 'hip'], [T.reach + 0.1, 'fist'], [T.let + 0.04, 'flat']]],
    play({ t, C, beats }) {
      // (a shiver of shock while caught; the belly shakes with the laugh)
      const shiver = beats(T.caught + 0.3, 7, 0.08), laugh = beats(T.laugh + 0.1, 2, 0.24), u = t % LOOP;
      C.py += shiver * 0.8 + laugh * 14; C.press += laugh * 0.12; C.hp += laugh * 3; C.s0 += shiver + laugh * 7; C.s1 += shiver + laugh * 7; C.esp += Math.max(0, laugh) * 0.4;
      // (follow-through: ears and belly settle over ~0.4 s after each big move)
      for (const [at, k] of [[T.grab + 0.26, 1], [T.caught + 0.14, 1.2], [T.caught + 0.54, 0.6], [T.fold + 0.22, 1.1], [T.fold + 1.02, 1], [T.laugh + 0.6, 0.6], [T.lift + 0.3, 0.8], [T.down + 0.3, 0.8], [T.home + 0.34, 0.8]] as [number, number][]) {
        // (belly and robe first, the ears a beat later and longest: everything at rest only after ~0.45 s)
        const e = u - at, ee = e - 0.12; if (e > 0 && e < 0.9) { const o = k * Math.sin(e * 2 * Math.PI / 0.3) * Math.exp(-e / 0.2); C.press += o * 0.02; C.bend2 += o * 1.2; }
        if (ee > 0 && ee < 1.1) { const o = k * Math.sin(ee * 2 * Math.PI / 0.36) * Math.exp(-ee / 0.3); C.esp += o * 0.2; }
      }
      // (weight: slow rock foot to foot while he stands proud, the belly a beat late; less while he acts)
      const g = u < T.snatch - 0.12 ? 0.4 : u < T.snatch + 0.18 ? 0.4 - 0.1 * soft((u - T.snatch + 0.12) / 0.3) : u < T.home - 0.15 ? 0.3 : 0.3 + 0.1 * soft((u - T.home + 0.15) / 0.4), w = (2 * Math.PI) / (LOOP / 4);
      const r = Math.sin(w * t) * g, rl = Math.sin(w * t - 0.9) * g;
      C.px += r * 9; C.roll += r * 2.2; C.hy += r * 2; C.press += Math.max(0, rl) * 0.03; C.bend2 += rl * 2.5; C.py += Math.abs(r) * -2;
      const gh = Math.max(0, (g - 0.3) / 0.7); C.heel0 = (C.heel0 ?? 0) + Math.max(0, r) * 12 * gh; C.y0 = (C.y0 ?? 0) - Math.max(0, r - 0.6) * 14 * gh; C.heel1 = (C.heel1 ?? 0) + Math.max(0, -r) * 12 * gh; C.y1 = (C.y1 ?? 0) - Math.max(0, -r - 0.6) * 14 * gh;
    },
    will({ t, C, K }) {
      const H = SHAPE.rest.slice(), by = (P: number[], w: number) => { if (w) for (let i = 0; i < N; i++) H[i] += (P[i] - H[i]) * w; };
      by(SHAPE.creep, C.tc ?? 0); by(SHAPE.hide, C.th ?? 0); by(SHAPE.held, C.tg ?? 0); by(SHAPE.bow, C.tb ?? 0); by(SHAPE.offer, C.tf ?? 0); by(SHAPE.watch, C.tw ?? 0);
      { const x = (C.px ?? 0) * 0.6 + (C.roll ?? 0) * 3, dt = t - TSW.t; TSW.t = t; if (!(dt > 0 && dt < 0.1)) { TSW.y = x; TSW.v = 0; } else { const n = Math.ceil(dt / 0.004), h = dt / n; for (let j = 0; j < n; j++) { TSW.v += (90 * (x - TSW.y) - 9 * TSW.v) * h; TSW.y += TSW.v * h; } } TSW.s = Math.max(-1, Math.min(1, (TSW.y - x) / 14)); }
      // (the laugh: the trunk's soft wave bounces with it, about three times a second)
      { const lt = (t % LOOP) - (T.laugh + 0.42), lw = Math.exp(-(lt * lt) / 0.16) * (C.tw ?? 0); if (lw > 0.01) for (let i = 2; i < N; i++) H[i] += lw * 9 * Math.sin(t * ((2 * Math.PI * 29) / LOOP) - i * 0.45) * (i / N); }
      const sniff = Math.sin(t * 20) * 4 * Math.max(0, (C.tc ?? 0) - 0.4), nd = (t % LOOP) - (T.bow + 0.55), nod = 16 * Math.exp(-nd * nd / 0.02) * (C.tb ?? 0);
      for (let i = N - 4; i < N; i++) H[i] += nod * (i - N + 5) / 4;
      const tf = C.tf ?? 0, mid = 4 * tf * (1 - tf);
      for (let i = 5; i < N; i++) H[i] += 80 * mid * Math.min(1, (i - 4) / 6);
      for (let i = 0; i < N; i++) H[i] += (sniff * i) / (N - 1) + 2.5 * Math.sin(t * (6 * Math.PI / LOOP) - i * 0.5) * (i / (N - 1));
      for (let i = 1; i < N; i++) H[i] = H[i - 1] + Math.max(-TURN, Math.min(TURN, H[i] - H[i - 1]));
      const dt = t - TS.t; TS.t = t;
      if (!(dt > 0 && dt < 0.1)) { TS.h = H.slice(); TS.v = H.map(() => 0); }
      else for (let i = 0; i < N; i++) { const w = 34 - i * 1, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let j = 0; j < n; j++) { TS.v[i] += (w * w * (H[i] - TS.h[i]) - 2 * 0.72 * w * TS.v[i]) * h; TS.h[i] += TS.v[i] * h; } }
      for (let i = 1; i < N; i++) TS.h[i] = TS.h[i - 1] + Math.max(-TURN - 4, Math.min(TURN + 4, TS.h[i] - TS.h[i - 1]));
      for (let i = 1; i <= N; i++) K.trunk.bend[i] = [((TS.h[i - 1] - (i === 1 ? TB : TS.h[i - 2])) * Math.PI) / 180, 0];
    },
    own(q) {
      const { P, C, F } = q;
      { // (the trunk laid link by link in the head's plane at the headings of TS)
        const K = q.K.trunk as unknown as { p: V3[]; m: Float64Array[]; seg: V3[] }, Hm = P.head, H0 = F.rests.head, R0 = WW.root.map((x, r) => x - H0[r]);
        K.p[0] = [0, 1, 2].map((r) => Hm[9 + r] + Hm[r * 3] * R0[0] + Hm[r * 3 + 1] * R0[1] + Hm[r * 3 + 2] * R0[2]) as V3;
        for (let i = 1; i <= N && TS.h.length; i++) {
          const w = ((TS.h[i - 1] - TB) * Math.PI) / 180, c = Math.cos(w), d = Math.sin(w), g = K.seg[i], l: V3 = [g[0] * c - g[1] * d, g[0] * d + g[1] * c, g[2]], o = K.p[i - 1], M = K.m[i - 1];
          K.p[i] = [0, 1, 2].map((r) => o[r] + Hm[r * 3] * l[0] + Hm[r * 3 + 1] * l[1] + Hm[r * 3 + 2] * l[2]) as V3;
          for (let r = 0; r < 3; r++) { M[r * 3] = Hm[r * 3] * c + Hm[r * 3 + 1] * d; M[r * 3 + 1] = Hm[r * 3 + 1] * c - Hm[r * 3] * d; M[r * 3 + 2] = Hm[r * 3 + 2]; }
          M[9] = o[0]; M[10] = o[1]; M[11] = o[2];
        }
      }
      // (the date in the trunk's finger; tossed to us it grows and flies out towards the camera)
      const Kp = q.K.trunk.p, a = Kp[N - 1], b = Kp[N], vw = q.F.view, sx = vw.x(b) - vw.x(a), ls = Math.hypot(sx, b[1] - a[1]) || 1, ang = Math.atan2(b[1] - a[1], sx), fly = Math.max(0, Math.min(1, (q.t % LOOP - T.toss) / 0.5));
      const s = (1 + fly * 0.6) * (1 + 0.4 * Math.max(0, Math.min(1, C.tb ?? 0))), tq = 11 - 10 * Math.max(0, -Math.sin(ang)) + 3 * Math.max(0, Math.min(1, C.tb ?? 0)), at: V3 = [b[0] + ((b[0] - a[0]) / ls) * tq + (22 * Math.max(0, -(b[1] - a[1]) / ls) ** 2) / vw.c + fly * 150, b[1] + ((b[1] - a[1]) / ls) * tq - 760 * fly + 120 * fly * fly, b[2] + ((b[2] - a[2]) / ls) * tq];
      P.tipd = mat(grown(turned((ang * 90) / Math.PI), s, s), at);
      const tt = q.t % LOOP; q.p.dh = (tt < T.grab && !(tt > T.hide + 0.1 && tt < T.back + 0.02)) || tt >= T.toss + 0.1 ? 1 : 0; const dt = tt >= T.grab && tt < T.toss + 0.04 ? 1 : 0, fr = (C.tf ?? 0) + (C.tw ?? 0) > 0.5 ? 1 : 0; q.p.dt = 0; q.p.df = tt >= T.toss + 0.04 && tt < T.toss + 0.55 ? 1 : 0; q.p.dcb = dt * (1 - fr); q.p.dcf = dt * fr;
      // (the ears: rest or saffron face by how far spread; the near one swapped for the lifted one while he holds it)
      q.p.esp = C.esp; q.p.esw = C.esw; q.p.tswL = Math.max(0, -TSW.s); q.p.tswR = Math.max(0, TSW.s); const wide = C.esp > 0.62 ? 1 : 0, mid = !wide && C.esp > 0.3 ? 1 : 0, lift = C.elg > 0.5 ? 1 : 0;
      q.p.earFR = 1 - wide - mid; q.p.earFM = mid; q.p.earFW = wide; q.p.earNR = lift ? 0 : 1 - wide - mid; q.p.earNM = lift ? 0 : mid; q.p.earNW = lift ? 0 : wide; const fl = lift && (C.elf > 0.55 || q.t % LOOP > T.lift + 0.3) ? 1 : 0; q.p.earL = lift * (1 - fl); q.p.flap = fl;
      const W = P[`hand${F.near}`], G = F.rests[`hand${F.near}`] as V3;
      P.grip = mat(turned(0), lift ? [W[9] - G[0], W[10] - G[1], W[11] - G[2]] as V3 : [0, 0, 0]);
      P.grip2 = mat(turned(0), [W[9] - WW.at[0], W[10] - WW.at[1], W[11] - WW.at[2]] as V3);
      void oval;
    },
  },
};
