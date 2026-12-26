// The Honeycomb, round three, worn by a boy: a soft quilted suit sewn as honeycomb, every cell a little cushion, so the whole
// suit bends with him; a snug hood glazed with honey that runs down it in fat drips; a honey dipper in his hand, a clay pot at
// his feet. Black outline: a round puffed body, a dome of honey on the head, the dipper's knob up in the air.
// His feeling: honey is the best thing in the world and it is always just out of reach. The joke: he stalks the pot, stretches
// for the drop, it lands on his nose, and he sits down where he is, perfectly happy, licking the dipper.
import { Lathe, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { Hood, clothCuff, legTube, padFoot } from '../kit/parts';
import { cuffLine, inkArm, lit, turned } from '../kit/stuff';

const LINE = '#6A3008';
/** The suit: warm wax gold, quilted. Its sleeves one step paler, so arm and body never melt. */
const WAX: Tone = { c: '#F7C54E', sh: '#9A4A0E', op: 0.46, hi: '#FFE9A0', back: '#E5A245', ink: LINE, inkW: 1.6 };
const SLEEVE: Tone = { ...WAX, c: '#FBD877', hi: '#FFF2C4' };
const HONEY: Tone = { c: '#EE8A0C', sh: '#7E2E02', op: 0.5, hi: '#FFD27A', back: '#C9620A', ink: '#5A2002', inkW: 1.5 };
const BOOT: Tone = { c: '#6A3A16', sh: '#2A1206', op: 0.5, hi: '#9C6234', ink: '#2A1206', inkW: 1.4 };
const WOOD: Tone = { c: '#A8662E', sh: '#4E2410', op: 0.55, hi: '#D8955A', ink: '#3E1A08', inkW: 1.3 };
const CLAY: Tone = { c: '#C8643A', sh: '#5E1A10', op: 0.5, hi: '#F09A6E', ink: '#4A140C', inkW: 1.6 };
const SEAM = '#B9701C', SHINE = '#FFF8E2', PAPER = '#9BE0DA';

/** The body of the suit: full at the chest, round at the belly, gathered in at the legs. */
const SUIT = new Lathe([[54, 22, 20], [62, 36, 32, 0, 1], [76, 47, 42, 0, 3], [96, 54, 50, 0, 5], [118, 58, 54, 0, 6], [136, 55, 51, 0, 4], [148, 48, 44, 0, 2], [156, 34, 30], [161, 0, 0]]);
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-113, 18, 17, 0, -4], [-110.5, 31, 29, 0, -4], [-106, 39, 37, 0, -4], [-99, 46, 43, 0, -4], [-64, 65, 61, 0, -2], [-46, 74, 70, 0, -1], [-38, 75, 71, 0, -1], [-28, 73, 69, 0, 0], [20, 63, 59, 0, 1], [44, 54, 50, 0, 2], [56, 46, 42, 0, 2], [62, 36, 32, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: WAX, open: [51, 52, 6], rim: [59, 60, 6], rimTone: { ...HONEY, c: '#E7951E', hi: '#FFD57A' }, lining: '#6E2C04', well: '#8E4208', sh: [-22, -10] });

type Cell = [number, number, 0 | 1 | 2];
/** Big honeycomb cells laid on a round surface, sharing their walls: [angle round, height, kind] (0 wax, 1 full of honey,
 *  2 empty, dark inside). Each is a whole closed hexagon of radius `r`, its wall drawn round it, its inside sunk in. */
function combCells(L: Lathe, v: Parameters<typeof turned>[1], list: Cell[], r: number, A: number) {
  // (one fixed radius for the whole grid, so neighbouring cells share their walls exactly: one wall between two cells)
  const deg = (u: number) => (u * 180) / (Math.PI * A);
  const hex = (c: number, y: number, rr: number): P2[] => Array.from({ length: 6 }, (_, k) => { const a = ((60 * k - 90) * Math.PI) / 180; return [c + deg(Math.cos(a) * rr), y + Math.sin(a) * rr]; });
  let walls = '', wax = '', honey = '', dark = '', waxPit = '', honeyPit = '', darkLip = '', shine = '';
  for (const [c, y, kind] of list) {
    if (L.face(c, y, v) < 0.12) continue;
    walls += L.patch(soften(hex(c, y, r), 2.4), v);
    // (each cell sunk in: its inside in shade, the lit floor shifted down and right, so the upper-left wall casts into it)
    const pit = L.patch(soften(hex(c, y, r * 0.8), 2.6), v), floor = L.patch(soften(hex(c + deg(r * 0.1), y + r * 0.12, r * 0.66), 2.6), v);
    if (kind === 1) { honeyPit += pit; honey += floor; shine += L.decal(c - deg(r * 0.16), y - r * 0.16, oval(0, 0, r * 0.2, r * 0.13, 14, -24), v); }
    else if (kind === 2) { dark += pit; darkLip += L.patch(soften(hex(c + deg(r * 0.1), y + r * 0.14, r * 0.66), 2.6), v); }
    else { waxPit += pit; wax += floor; }
  }
  return fill(walls, '#E8A535') + fill(waxPit, '#C27A1E') + fill(wax, '#F3BD48') + fill(honeyPit, '#9A3E04') + fill(honey, HONEY.c)
    + fill(darkLip, '#7A3608') + fill(dark, '#5A2604', ' fill-opacity=".6"')
    + line(walls, LINE, 2, ' stroke-opacity=".8"') + fill(shine, SHINE, ' fill-opacity=".85"');
}

/** The honey yoke's outline round the shoulders (angle round, height): its lower edge runs down in round-ended drips of uneven length. */
function yokeEdge(): P2[] {
  const top: P2[] = [[-115, 56], [-60, 58], [0, 60], [60, 58], [115, 56]], out: P2[] = [[112, 70]];
  // (drips from right to left: [centre angle, half width, length below the edge])
  const drips: [number, number, number][] = [[84, 10, 14], [34, 12, 26], [-14, 10, 12], [-62, 11, 20]];
  for (const [c, w, l] of drips) { const e = 76 + Math.abs(c) * 0.04; out.push([c + w + 5, e], [c + w, e + l * 0.6], [c + w * 0.7, e + l * 0.92], [c, e + l], [c - w * 0.7, e + l * 0.92], [c - w, e + l * 0.6], [c - w - 5, e]); }
  out.push([-110, 70]);
  return [...top, ...out];
}
/** The wooden dipper, in its own space: 0,0 where it is held, along +x. */
function dipperArt(drip = 1): string {
  const handle = poly([[-34, -3.4], [56, -4], [56, 4], [-34, 3.4]]), end = poly(oval(-34, 0, 4.6, 4.6, 20)), neck = poly([[54, -5.6], [62, -5.6], [62, 5.6], [54, 5.6]]);
  // (the head: five wooden ridges, each a fat ring, the grooves between them dark)
  const ring = (x: number, h: number) => poly(oval(x, 0, 4.6, h, 24)), ridges = [66, 74.5, 83, 91.5, 99].map((x, i) => ring(x, 11 + [0, 2, 3, 2, 0][i]));
  const grooves = line([70.3, 78.8, 87.3, 95.8].map((x, i) => `M${x},${-12 - [1, 2.5, 2.5, 1][i]}L${x},${12 + [1, 2.5, 2.5, 1][i]}`).join(''), '#4E2410', 2.2, ' stroke-opacity=".75"');
  // (honey all over the far half of the head, a smooth round coat: what hangs from it is its own piece, so it always hangs down)
  const coat = 'M84,-13C92,-17 102,-16 106,-9C110,-2 110,4 106,10C102,16 92,17 84,13C81,9 80,4 80,0C80,-5 81,-10 84,-13Z';
  return mass([handle, end, neck], WOOD, { dx: 2, dy: 3 }) + mass(ridges, WOOD, { dx: 2, dy: 3, marks: grooves }) + mass([coat], HONEY, { dx: 2, dy: 3 })
    + line('M88,-11Q97,-14 103,-8', SHINE, 2.4) + line('M-28,-1.6L50,-2', '#D8955A', 1.6);
}
/** The honey hanging from the dipper's head, in its own space: 0,0 where it leaves the coat, down = +y. A thick neck that sags and
 *  a heavy drop at its end (stretched longer by `s`). */
function dripArt(): string {
  const d = 'M-6,-2C-6,-9 6,-9 6,-2C6,4 4,10 4,15C4,19 8,22 8,27C8,33 4,37 0,37C-4,37 -8,33 -8,27C-8,22 -4,19 -4,15C-4,10 -6,4 -6,-2Z';
  return mass([d], HONEY, { dx: 1.5, dy: 2 }) + fill(poly(oval(-3, 26, 1.6, 3, 12)), SHINE) + line('M-3,0Q-2,6 -2,12', SHINE, 1.6, ' stroke-opacity=".7"');
}
/** The clay pot: round, a thick lip, honey over the lip running down one side. 0,0 on the floor under its middle. */
function potArt(): string {
  const body = `M-30,-2C-44,-14 -46,-44 -30,-58L30,-58C46,-44 44,-14 30,-2Z`, lip = poly(oval(0, -60, 32, 8, 40)), mouth = poly(oval(0, -61, 25, 5, 40));
  const run = `M-24,-64Q-10,-68 8,-66Q22,-64 26,-58Q30,-46 26,-34Q24,-28 21,-34Q19,-44 16,-52Q10,-55 2,-55Q-2,-44 -6,-42Q-10,-44 -10,-54Q-18,-56 -24,-58Z`;
  return mass([poly(oval(0, 0, 40, 7, 30))], { ...CLAY, c: '#1C3A3A', ink: undefined }, { dx: 0, dy: 0, hi: 0 }).replace('fill="#1C3A3A"', 'fill="#1C3A3A" fill-opacity=".16"')
    + mass([body], CLAY, { dx: -9, dy: -4, marks: line('M-38,-30Q0,-22 38,-30', CLAY.sh, 2, ' stroke-opacity=".45"') })
    + mass([lip], CLAY, { dx: -3, dy: -2 }) + fill(mouth, '#5A1E0C') + fill(poly(oval(0, -60, 22, 3.4, 30)), HONEY.c) + mass([run], HONEY, { dx: 2, dy: 3 }) + line('M-12,-63Q4,-65 16,-62', SHINE, 2.6);
}

/** How he stands at rest: the dipper up by his shoulder, eyes on it; weight on the back leg, the other toe turned out. */
const STANCE: Stance<SuitPose> = { deg: -20, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 16, chest: -10, hips: -0.2, shoulders: 0.16 },
  arms: [{ s: [-40, 80, 0], e: [-84, 104, 14], h: [-96, 62, 26], hand: 'grip' }, { s: [40, 80, 0], e: [64, 118, 10], h: [80, 128, 22], hand: 'palm' }],
  legs: [[[-18, 156, 2], [-12, 178, 10], [-8, 199, 4]], [[18, 156, 0], [34, 176, 16], [44, 196, 4]]], feet: [{ yaw: -6 }, { yaw: 30 }],
  head: { x: 0, turn: -8, tilt: 8, gaze: [-0.5, -0.5] },
} };
const HOLD: Shape = { ...HANDS.fist, tilt: 0.1, F: [[10.6, 14.5, -0.05, 6.4], [1.6, 16.5, -0.02, 6.6], [-7.4, 15, 0, 6.3], [-15.2, 11.4, 0.04, 5.5]], from: 5, curl: 0.35, bend: 0.4, thin: 0.4, thumb: [[-10, 9], [-3, 20], [7, 25], [18, 22]], tw: [7.2, 6.2], over: true };
/** Where the dipper sits in the hand at rest, and which way it points (degrees). */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 16, w[1] + Math.sin(a) * 16] as P2 }; };
const BODY_CELLS: Cell[] = [[-33.67, 92, 0], [0.0, 92, 1], [33.67, 92, 0], [-50.51, 120.5, 1], [-16.84, 120.5, 2], [16.84, 120.5, 0], [50.51, 120.5, 0], [-33.67, 149, 0], [0.0, 149, 1], [33.67, 149, 0]];
const HOOD_CELLS: Cell[] = [[-74, -30, 0], [-96, -4, 1], [-72, 22, 0], [74, -30, 1], [96, -4, 0], [72, 22, 2], [-120, -30, 0], [120, -30, 0], [0, -76, 0]];
const DIP = -100, POT: P2 = [-118, 201];
/** Where the dipper's honey leaves its head at rest (world), and the dipper's scale: set while the body is drawn, read by the drip bone. */
let DRIP0: P3 = [0, 0, 0], DRIPK = 1, GRIP0: P3 = [0, 0, 0], DIPLEN = 150;
const sway = { x: 0, v: 0, px: 0, t: -1 };

// ---- the key poses (stills first; the film is made from them once they pass)
/** Stalking the pot: down on bent knees, hips back, chest over the front foot, the dipper cocked back behind his head. */
const SNEAK: Pose = { px: 20, py: 26, roll: -22, bend: -10, bend2: -8, twist: -4, tall: 0.95, press: 0.04, hr: -6, hy: -10, hp: 10, hh: 6, s0: -6, s1: 2, a0: 236, b0: 232, w0: 0, a1: 132, b1: 140, x0: -16, y0: 0, heel0: 0, x1: 40, y1: 0, heel1: 40 };
/** Reaching for the drop: up on the toes of one foot, the other leg back, one long arch from the toes to the dipper held high, head back, mouth open under it. */
const STRETCH: Pose = { px: -18, py: -12, roll: -14, bend: -4, bend2: -8, twist: -4, tall: 1.1, press: -0.04, hr: 4, hy: -6, hp: -22, hh: -6, s0: -12, s1: 4, a0: 238, b0: 244, w0: 0, a1: 24, b1: 8, x0: -14, y0: 0, heel0: 46, x1: 42, y1: -40, heel1: 30 };
/** Splat on the nose: knees buckle, hips go back, shoulders up, the free arm flung out wide, one foot off the floor. */
const SPLAT: Pose = { px: 22, py: 14, roll: 24, bend: 10, bend2: 10, twist: 6, tall: 0.97, press: 0.03, hr: 16, hy: 4, hp: -14, hh: -8, s0: -14, s1: -14, a0: 214, b0: 286, w0: 0, a1: 20, b1: -20, x0: -34, y0: -22, heel0: -20, x1: 24, y1: 0, heel1: 0 };
/** Sat down where he stood: bottom on the floor, knees up, leaning back on his free hand, the dipper at his mouth. */
const SIT: Pose = { px: 10, py: 52, roll: 26, bend: 8, bend2: 6, twist: 4, tall: 0.96, press: 0, hr: -10, hy: -4, hp: 6, hh: 2, s0: 2, s1: -4, a0: 120, b0: 200, w0: 0, a1: 62, b1: 52, w1: -70, x0: -30, y0: 0, heel0: 0, x1: -22, y1: 0, heel1: 0 };
/** A finger to his lips, a quick look at us: the sneak with the free hand up at his mouth. */
const HUSH: Pose = { ...SNEAK, a1: 168, b1: 246, hy: -2, hp: 6 };
/** The dip: still crouched, the dipper pushed down into the pot, the free hand on its side. */
const DUNK: Pose = { ...SNEAK, py: 54, roll: -30, a0: 116, b0: 210, a1: 132, b1: 140, hy: -14, hp: 14 };
/** One hop on the standing foot while the honey pulls back. */
const HOP: Pose = { ...STRETCH, py: -30, tall: 1.12, heel0: 20 };
/** Sitting, licking the honey off his finger. */
const LICK: Pose = { ...SIT, a1: 166, b1: -116, w1: 0, hr: -14, hp: 10 };
/** Sitting, the dipper laid down across the pot. */
const LAY: Pose = { ...LICK, a0: 104, b0: 186 };
/** Sitting, his hand back from the pot, resting on his knee. */
const GRAB: Pose = { ...DUNK, b1: 140 };
/** Both hands on his cheeks, eyes shut, savouring it. */
const CHEEKS: Pose = { ...LICK, a0: 112, b0: 252, w0: 0, hr: -8, hp: 4 };
/** Eyes open: his near hand feels the floor beside him for the dipper. */
const FEEL: Pose = { ...CHEEKS, a0: 90, b0: 150, a1: 66, b1: 36, w1: -60, hy: 10, hp: 12, hr: 4 };
/** He looks at the pot. */
const LOOKPOT: Pose = { ...FEEL, hy: -18, hp: 26, hr: -14 };
/** Up on his feet again, still savouring it: weight on the back leg, the hip out, the front heel up, both hands at his cheeks. */
const STANDC: Pose = { ...CHEEKS, a0: 165, b0: 215, w0: 0, a1: 140, b1: -124, w1: 0, px: -14, py: -4, roll: -16, bend: -4, bend2: -5, twist: 2, tall: 1.06, press: 0, hr: -14, hy: -6, hp: 0, hh: 0, s0: -6, s1: 6, x0: -22, y0: 0, heel0: 0, x1: 20, y1: 0, heel1: 44 };
/** The sway of it: the weight rocks over to the front foot, the back heel lifts, the head tilts the other way. */
const ROCK: Pose = { ...STANDC, a0: 40, b0: 380, a1: 166, b1: -116, px: 22, roll: 17, bend: 3, hr: 16, hy: 6, x0: -12, y0: -22, heel0: 30, heel1: 0, s0: 6, s1: -6 };
/** Standing, he pats his side for the dipper and looks away from the pot, the weight back on one leg. */
const PAT: Pose = { ...STANDC, a0: 96, b0: 160, w0: 0, a1: -20, b1: -60, w1: -40, x0: -22, y0: 0, px: -6, roll: 14, hr: 12, hy: 20, hp: -4, heel0: 40, heel1: 0 };
/** Then a snap of the head to the pot. */
const SPOT: Pose = { ...PAT, a1: 30, b1: 4, hy: -20, hp: 20, hr: -14, px: -18, roll: -18, heel0: 0, heel1: 44 };

/** The story's clock (the wrapped time the beats use). */
const OPEN = 0.5, LOOP = 10;
const K = { sneak: 1, hush: 1.66, back: 2.06, bub: 2.18, dip: 2.28, pull: 2.62, hop: 2.98, land: 3.18, snap: 4.02, sit: 5.5, lick: 5.95, lay: 6.5, let: 6.74, cheek: 6.92, rise: 7.15, wrap: 7.8, tip: 8.0, sink: 8.45, gone: 8.95, eyes: 9.0, feel: 9.05, look: 9.35, grab: 9.55, take: 9.85, up: 10.0 };
const beats: Move[] = [
  { at: 0.001, in: 0.01, feel: 'soft', to: 'rest' },
  { at: K.sneak, in: 0.32, feel: 'soft', to: SNEAK }, { at: K.hush, in: 0.14, feel: 'snap', to: HUSH }, { at: K.back, in: 0.16, feel: 'soft', to: SNEAK },
  { at: K.dip, in: 0.14, feel: 'snap', to: DUNK }, { at: K.pull, in: 0.3, feel: 'soft', to: STRETCH }, { at: K.hop, in: 0.12, feel: 'soft', to: HOP }, { at: K.land, in: 0.14, feel: 'soft', to: STRETCH },
  { at: K.snap, in: 0.12, feel: 'snap', to: SPLAT }, { at: K.sit, in: 0.42, feel: 'soft', to: SIT }, { at: K.lick, in: 0.22, feel: 'soft', to: LICK },
  { at: K.lay, in: 0.24, feel: 'soft', to: LAY }, { at: K.cheek, in: 0.26, feel: 'soft', to: CHEEKS },
  { at: K.rise, in: 0.4, feel: 'soft', to: STANDC }, { at: K.wrap, in: 0.34, feel: 'soft', to: ROCK }, { at: K.sink, in: 0.34, feel: 'soft', to: STANDC },
  { at: K.feel, in: 0.24, feel: 'soft', to: PAT }, { at: K.look, in: 0.12, feel: 'snap', to: SPOT },
  { at: K.grab, in: 0.26, feel: 'soft', to: GRAB }, { at: K.up, in: 0.4, feel: 'soft', to: 'rest' },
];
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** The strand of honey between two points: drawn along +x from 0 to 100, thick at both ends, thin in the middle, a little sag. */
function strandArt(): string {
  const N = 16, top: P2[] = [], bot: P2[] = [];
  for (let i = 0; i <= N; i++) { const x = (i / N) * 100, u = i / N, h = 7.5 - 5.4 * Math.sin(Math.PI * u) ** 0.7, sag = 5 * Math.sin(Math.PI * u); top.push([x, sag - h]); bot.push([x, sag + h]); }
  const d = 'M' + [...top, ...bot.reverse()].map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + 'Z';
  return mass([poly(oval(0, 0, 8, 8, 18)), d, poly(oval(100, 0, 8, 8, 18))], HONEY, { dx: 0, dy: 1.5 }) + line('M8,-3Q50,1 92,-3', SHINE, 1.6, ' stroke-opacity=".8"');
}
/** The strand at the snap: a whip, curved, thick at its flying end (x 0), thin at the dipper (x 100). */
function whipArt(): string {
  const N = 18, top: P2[] = [], bot: P2[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = u * 100, h = 9.5 - 7.2 * u, y = -16 * Math.sin(Math.PI * u) + 7 * Math.sin(2 * Math.PI * u); top.push([x, y - h]); bot.push([x, y + h]); }
  const d = 'M' + [...top, ...bot.reverse()].map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + 'Z';
  return mass([poly(oval(0, 0, 11, 11, 20)), d], HONEY, { dx: 0, dy: 1.5 }) + line('M-4,-6Q20,-16 46,-14', SHINE, 2);
}
/** A honey bubble rising in the pot, 0,0 at its foot. */
const bubbleArt = () => mass([poly(oval(0, -7, 7, 7, 20))], HONEY, { dx: 1, dy: 1.5 }) + fill(poly(oval(-2.4, -9.6, 2, 1.4, 10, -20)), SHINE);
/** Honey over his right eye and his nose (head picture space), with two drips that run down. */
function gooArt(): string {
  // (a round gob over his near eye, running down the cheek in one drip; clear of the nose)
  const d = 'M-14,-4C-16,-16 -6,-24 6,-22C18,-20 24,-10 22,2C21,10 18,14 18,22C18,30 19,36 16,40C13,44 8,42 8,36C8,30 9,24 6,18C0,16 -6,14 -10,10C-13,6 -13,2 -14,-4Z';
  return `<g transform="translate(${GOO_AT[0]} ${GOO_AT[1]})">` + mass([d], HONEY, { dx: -1.5, dy: -1.5 }) + line('M-6,-14Q4,-19 14,-14', SHINE, 2.2) + fill(poly(oval(14, 34, 1.4, 2.2, 10)), SHINE) + '</g>';
}
const GOO_AT: P2 = [-7, -16];
const SPILL_SW = { by: 'hs', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] + 40) / 90); return [k * 14, -k * Math.abs(k) * 3, 0]; } };
const SPILL_ST = { by: 'hst', d: (p: [number, number, number]): [number, number, number] => [0, ss((p[1] + 10) / 60) * 12, 0] };
const GOO_SL = { by: 'gs', d: (p: [number, number, number]): [number, number, number] => [0, 7 + Math.max(0, p[1]) * 0.18, 0] };
/** Module state for the springs (the hood's drips, the dipper's honey) and the dipper the pot keeps. */
const sp = { x: 0, v: 0, y: 0, vy: 0, hx: 0, hy: 0, hvx: 0, hvy: 0, t: -1 };
let LAID: number[] | null = null;

export const honeycomb3: Costume = {
  id: 'honeycomb3', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [-12, 8], high: 436 },
  own: () => ({ pot: { on: 'world', at: [0, 0, 0] }, drip: { on: 'world', at: [0, 0, 0] }, strand: { on: 'world', at: [0, 0, 0] }, lay: { on: 'world', at: [0, 0, 0] }, bub: { on: 'world', at: [0, 0, 0] }, col: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([22, 21, 18.5, 16, 15]), leg = (i: 0 | 1) => {
      const pts = L.pts(legs[i]), T = turned({ pts, w: L.w }, v, i === far ? 0.5 : 0.36), [, kn] = legs[i].map((p) => v.at(p)), q = i ? 1 : -1;
      const crease = leaf(soften([[kn[0] - q * 12, kn[1] - 2], [kn[0] - q * 2, kn[1] + 3], [kn[0] + q * 8, kn[1] + 1]], 6), 2.6);
      return { name: `leg${i}`, svg: mass([tube(pts, L.w, v, 9)], WAX, { ...lit(T, 'cloth', WAX, { k: 0.7 }), cast: i === far ? [shift(tube(L.pts(legs[near]), L.w, v, 9), -6, -3)] : [], marks: fill(crease, WAX.ink!, ' fill-opacity=".55"') }), on: (p: P3) => F.leg(i, p[0], p[1]), cell: 5 };
    };
    const boot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#E9B66A', { toes: [[0, 15]] }));
    const B = turned(SUIT, v, 0.36), bib = SUIT.patch(soften(yokeEdge(), 2.2), v);
    const suit = mass([SUIT.outline(v)], WAX, { ...lit(B, 'cloth', WAX, { k: 0.8 }), over: combCells(SUIT, v, BODY_CELLS, 19, 56), cast: [head] });
    const glaze = mass([bib], HONEY, { dx: -4, dy: -3, cast: [head], shine: line(SUIT.line([[-44, 64], [-20, 67], [4, 67]], v), SHINE, 3.4) + fill(SUIT.decal(-30, 84, oval(0, 0, 3, 4, 14), v), SHINE) });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [19, 17, 14.5], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 11, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: HONEY, trim: '#FFD27A', w: [15, 17.6], long: 14, back: 10 });
    const { a, at } = held(F), r = (a * 180) / Math.PI + DIP + 90, rr = (r * Math.PI) / 180, sc = 1.15 * F.k; DRIP0 = [at[0] + Math.cos(rr) * 94 * sc, at[1] + Math.sin(rr) * 94 * sc, 0]; DRIPK = sc; GRIP0 = [at[0], at[1], 0]; DIPLEN = 140 * sc; const dip = `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(1.15 * F.k).toFixed(3)})">${dipperArt()}</g>`;
    const drip = { name: 'drip', svg: `<g transform="scale(${DRIPK.toFixed(3)}) translate(0 9)">${dripArt()}</g>`, on: 'drip', placed: true, cell: 6, box: [-40, -20, 80, 90] as [number, number, number, number], when: { by: 'dr', is: 1 } };
    const strand = { name: 'strand', svg: strandArt(), on: 'strand', placed: true, cell: 5, box: [-12, -20, 124, 40] as [number, number, number, number], when: { by: 'st', is: 1 } };
    const whip = { name: 'whip', svg: whipArt(), on: 'strand', placed: true, cell: 5, box: [-14, -36, 128, 56] as [number, number, number, number], when: { by: 'st', is: 2 } };
    // (the honey's grip on the laid dipper: one thick band wrapped round its head)
    const wrapD = 'M74,-20C80,-24 88,-22 92,-16C96,-8 100,4 104,12C107,18 104,24 98,24C92,24 88,18 86,12C83,4 80,-4 76,-10C73,-14 72,-18 74,-20Z';
    const wrap = { name: 'wrap', svg: `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(1.15 * F.k).toFixed(3)})">${mass([wrapD], HONEY, { dx: 1.5, dy: 2 })}${line('M80,-17Q88,-14 92,-6', SHINE, 2)}</g>`, on: 'lay', placed: true, cell: 6, when: { by: 'wr', is: 1 } };
    // (paper below the floor under the pot, so the dipper sinking into it never shows under its base)
    const under = { name: 'under', svg: `<rect x="${POT[0] - 40}" y="${POT[1] - 14}" width="80" height="140" fill="${PAPER}"/>`, on: 'world', placed: true, cell: 12, box: [POT[0] - 42, POT[1] - 16, 84, 160] as [number, number, number, number], when: { by: 'ld', is: 1 } };
    return [
      { name: 'laid', svg: dip, on: 'lay', placed: true, cell: 10, when: { by: 'ld', is: 1 } }, wrap, under, ...k.floor({ rx: 70, tint: '#3A2A10' }), { name: 'pot', svg: `<g transform="translate(${POT[0]} ${POT[1]})">${potArt()}</g>`, on: 'pot', placed: true, plain: true, cell: 8, box: [POT[0] - 60, POT[1] - 90, 120, 104] }, { name: 'col', svg: mass(['M-33,2C-33,-12 -18,-24 0,-24C18,-24 33,-12 33,2C33,8 29,10 25,8C20,7 16,10 14,15C12,19 8,19 7,14C6,10 3,9 0,9C-6,9 -9,13 -13,13C-17,13 -18,8 -23,8C-29,9 -33,8 -33,2Z'], HONEY, { dx: 1.5, dy: 2 }) + line('M-22,-10Q-12,-19 2,-20', SHINE, 2.6), on: 'col', placed: true, cell: 6, box: [-38, -28, 76, 50] as [number, number, number, number], when: { by: 'cl', is: 1 } },
      { name: 'bubble', svg: bubbleArt(), on: 'bub', placed: true, cell: 4, box: [-14, -20, 28, 24], when: { by: 'bb', is: 1 } },
      leg(far), boot(far), leg(near), boot(near),
      { name: 'suit', svg: suit, deep: k.deep(deepLathe(SUIT, v)), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 6 },
      ...sleeve(far), ...k.hand(far === 0 ? 0 : 1, { k: 1, shapes: { hold: HOLD }, tone, part: far === 0 ? 'back' : undefined }), cuff(far),
      ...(far === 0 ? [{ name: 'dipper', svg: dip, on: 'hand0', placed: true, cell: 10, when: { by: 'hd', is: 1 } }, drip, ...k.hand(0, { k: 1, shapes: { hold: HOLD }, tone, part: 'front' })] : []),
      HEAD,
      ...sleeve(near), { name: 'yoke', svg: glaze, deep: (x: number, y: number) => k.deep(deepLathe(SUIT, v))(x, y) + 4, on: (p: P3) => F.trunk(p[1]), cell: 6 }, ...k.hand(near, { k: 1, shapes: { hold: HOLD }, tone, part: near === 0 ? 'back' : undefined }),
      ...(near === 0 ? [{ name: 'dipper', svg: dip, on: 'hand0', placed: true, cell: 10, when: { by: 'hd', is: 1 } }, drip, ...k.hand(0, { k: 1, shapes: { hold: HOLD }, tone, part: 'front' })] : []), cuff(near), strand, whip,
    ];
  },
  head(f, v) {
    const u = v, T = turned(SHELL, u, 0.36);
    // (honey poured over the crown: a glossy cap that follows the hood round, its lower edge running down in fat drips)
    const edge: [number, number][] = [[-180, -70], [-150, -74], [-120, -68], [-104, -52], [-96, -70], [-76, -80], [-58, -76], [-46, -58], [-40, -50], [-32, -62], [-18, -82], [0, -86], [16, -82], [26, -64], [32, -54], [40, -66], [56, -80], [76, -76], [92, -60], [100, -50], [108, -66], [124, -74], [150, -72], [180, -70]];
    const cap = SHELL.patch(soften([[-180, -111.5], [180, -111.5], ...edge.slice().reverse()] as P2[], 4), u), shine = line(SHELL.line([[-50, -92], [-30, -98], [-8, -101]], u), SHINE, 4.4) + fill(SHELL.decal(-40, -50, oval(0, 0, 2.6, 3.4, 14), u), SHINE) + fill(SHELL.decal(34, -54, oval(0, 0, 2.4, 3, 14), u), SHINE);
    const [well, own, hood] = HOOD.pieces(f, u, { paint: { ...lit(T, 'cloth', WAX, { k: 0.8 }), over: combCells(SHELL, u, HOOD_CELLS, 19, 66) } as never });
    const glaze = { name: 'glaze', svg: inside(SHELL.outline(u), mass([cap], HONEY, { dx: -5, dy: -4, cut: HOOD.roll(u), shine })), deep: (x: number, y: number) => HOOD.deep(u)(x, y) + 2, on: 'head', cell: 8 };
    // (the honey's second shape: the same pour as the cap, no line between them. It runs over the hood's upper corner, thick at the root,
    //  and hangs down its side in two uneven drips; the long one ends in a drop about to fall.)
    const S = 'M18,-108C30,-107 40,-103 46,-99C56,-92 66,-90 74,-86C84,-78 92,-66 96,-44C99,-28 100,-6 99,12C98,22 99,30 99,36C105,42 107,53 101,59C95,64 87,61 86,53C86,46 90,41 93,36C93,30 92,27 90,24C89,30 88,36 85,40C82,43 78,41 78,35C78,28 79,20 78,10C77,-10 74,-30 66,-48C58,-64 44,-80 18,-90Z';
    const edgeInk = 'M18,-108C30,-107 40,-103 46,-99C56,-92 66,-90 74,-86C84,-78 92,-66 96,-44C99,-28 100,-6 99,12C98,22 99,30 99,36C105,42 107,53 101,59C95,64 87,61 86,53C86,46 90,41 93,36C93,30 92,27 90,24C89,30 88,36 85,40C82,43 78,41 78,35C78,28 79,20 78,10C77,-10 74,-30 66,-48C61,-58 56,-65 50,-71';
    const spill = { name: 'spill', svg: mass([S], { ...HONEY, ink: undefined }, { dx: -4, dy: -3, shine: line('M74,-92Q88,-72 93,-46Q96,-24 95,0', SHINE, 3.4) + fill(poly(oval(98, 48, 2.4, 3.4, 14)), SHINE) + fill(poly(oval(82, 30, 1.4, 2.2, 10)), SHINE, ' fill-opacity=".8"') })
      + line(edgeInk, HONEY.ink!, 2.2), deep: (x: number, y: number) => HOOD.deep(u)(x, y) + 4, on: 'head', cell: 6, morph: [SPILL_SW, SPILL_ST] };
    const goo = { name: 'goo', svg: gooArt(), deep: () => 60, on: 'head', cell: 5, morph: [GOO_SL], when: { by: 'goo', is: 1 } };
    const tg = u.at([19, 37, 66]), tongue = { name: 'tongue', svg: `<path d="M${tg[0] - 3},${tg[1] - 2}Q${tg[0] + 6},${tg[1] - 4} ${tg[0] + 8},${tg[1] + 3}Q${tg[0] + 7},${tg[1] + 9} ${tg[0] + 1},${tg[1] + 7}Q${tg[0] - 3},${tg[1] + 4} ${tg[0] - 3},${tg[1] - 2}Z" fill="#E0566A" stroke="#9A2A3A" stroke-width="1.6"/>`, on: 'head', deep: () => 320, cell: 16, when: { by: 'tongue', is: 1 } };
    return [well, own, hood, glaze, spill, goo, tongue];
  },
  play: {
    open: OPEN, loop: LOOP, base: { px: -4, heel1: 34, x1: 24, y1: -2 }, beats, lag: { hy: 0.06, hp: 0.05 },
    own(q) {
      const t = q.t, P = q.P, F = q.F;
      const dt = sp.t < 0 || t <= sp.t || t - sp.t > 0.1 ? 0 : t - sp.t;
      // the pot: it tips and slides towards him while the honey is pulled, then drops back and wobbles
      const pull = t >= K.pull && t < K.snap ? ss((t - K.pull) / (K.snap - K.pull)) : 0, after = t >= K.snap ? Math.exp(-(t - K.snap) * 5) * Math.sin((t - K.snap) * 26) : 0;
      const shake = t >= K.land + 0.05 && t < K.snap ? Math.sin(t * 2 * Math.PI * 17) : 0;
      const tip = (pull * 9 + shake * 1.6 - after * 6) * Math.PI / 180, slide = pull * 14 * (t < K.snap ? 1 : 0) + (t >= K.snap ? 14 * Math.max(0, 1 - (t - K.snap) / 0.25) : 0);
      const dp = place(P.hand0, F.rests.hand0, DRIP0);
      // (the dunk: the pot shuffles under the dipper's head, as if the honey reached for it)
      const wd = t >= K.dip && t < K.pull + 0.4 ? ss((t - K.dip) / 0.12) * (1 - ss((t - K.pull) / 0.4)) : 0, slide2 = wd * Math.max(-40, Math.min(40, (dp[0] - (POT[0] + 6)) / 2));
      const pv: P2 = [POT[0] + 38 + slide + slide2, POT[1]], c = Math.cos(tip), sn = Math.sin(tip);
      const potM = (a: P2): P3 => [c * (a[0] - pv[0]) - sn * (a[1] - pv[1]) + pv[0] + slide + slide2, sn * (a[0] - pv[0]) + c * (a[1] - pv[1]) + pv[1], 0];
      const o = potM([0, 0]); P.pot = mat([c, -sn, 0, sn, c, 0, 0, 0, 1], o);
      const mouth = potM([POT[0] + 6, POT[1] - 62]);
      // the dipper's honey: hangs from the dipper, swings a beat late
      if (dt > 0) { const vx = (dp[0] - sp.hx) / dt; sp.v += (-70 * sp.x - 8 * sp.v - vx * 0.012) * dt; sp.x = Math.max(-0.6, Math.min(0.6, sp.x + sp.v * dt)); }
      sp.hx = dp[0];
      const dc = Math.cos(sp.x), ds = Math.sin(sp.x), dst = 1 + 0.08 * Math.sin(((t - OPEN) / LOOP) * 2 * Math.PI * 5) - Math.abs(sp.x) * 0.2;
      P.drip = mat([dc, -ds * dst, 0, ds, dc * dst, 0, 0, 0, 1], dp);
      // the hood's drips: a spring on the head's movement, so they swing a beat late on each jump and stretch at the splat
      const H = P.head, hx = H[9] ?? 0, hy = H[10] ?? 0;
      if (dt > 0) { const ax = (hx - sp.y) / dt, ay = (hy - sp.vy) / dt; sp.hvx += (-120 * sp.hvy - 10 * sp.hvx - ax * 0.02) * dt; sp.hvy = Math.max(-1.2, Math.min(1.2, sp.hvy + sp.hvx * dt)); sp.y = hx; sp.vy = hy; void ay; } else { sp.y = hx; sp.vy = hy; }
      q.p.hs = sp.hvy; q.p.hst = t >= K.snap && t < K.snap + 0.7 ? Math.sin(Math.min(1, (t - K.snap) / 0.16) * Math.PI * 0.5) * Math.exp(-(t - K.snap) * 3) : 0;
      sp.t = t;
      // the bubble: the pot has noticed him
      const bu = t >= K.gone - 0.1 ? (t - (K.gone - 0.05)) / 0.34 : (t - K.bub) / 0.34; q.p.bb = bu > 0 && bu < 1 ? 1 : 0; const bs = bu < 0.75 ? ss(bu / 0.6) : 1 + (bu - 0.75) * 2.2;
      P.bub = mat([bs, 0, 0, 0, bs, 0, 0, 0, 1], [mouth[0] + 8, mouth[1] + 2, 0]);
      // the strand: from the pot's mouth to the dipper while he pulls; at the snap its pot end flies into his face
      const face = place(H, F.rests.head, [GOO_AT[0], GOO_AT[1], 0]);
      let A: P3 | null = null, B: P3 = dp, thin = 1, whipOn = false, colOn = 0; q.p.wr = 0;
      if (t >= K.pull - 0.02 && t < K.snap) { A = mouth; thin = 1 + (t > K.land ? 0.18 * Math.sin(t * 2 * Math.PI * 19) : 0); }
      else if (t >= K.snap && t < K.snap + 0.12) { const u = ss((t - K.snap) / 0.12); A = [lerp(mouth[0], face[0], u), lerp(mouth[1], face[1], u), 0]; whipOn = t >= K.snap + 0.03 && t < K.snap + 0.09; }
      // the dipper laid across the pot: the honey reaches up and pulls it in
      q.p.hd = 1; q.p.ld = 0;
      if (t >= K.let && t < K.take) {
        if (!LAID || t < K.let + 0.02) { const R = P.hand0, J = F.rests.hand0; LAID = [R[0], R[1], R[2], R[3], R[4], R[5], R[6], R[7], R[8], R[9] - (R[0] * J[0] + R[1] * J[1] + R[2] * J[2]), R[10] - (R[3] * J[0] + R[4] * J[1] + R[5] * J[2]), 0]; }
        const L = LAID;
        // (the dipper's axis in the world, grip -> head; the honey turns it head down about its head, then draws it in)
        const hx0 = L[0] * DRIP0[0] + L[1] * DRIP0[1] + L[9], hy0 = L[3] * DRIP0[0] + L[4] * DRIP0[1] + L[10];
        const gx = L[0] * GRIP0[0] + L[1] * GRIP0[1] + L[9], gy = L[3] * GRIP0[0] + L[4] * GRIP0[1] + L[10];
        let want = Math.PI / 2 - Math.atan2(hy0 - gy, hx0 - gx); while (want > Math.PI) want -= 2 * Math.PI; while (want < -Math.PI) want += 2 * Math.PI;
        const tip = ss((t - K.tip) / 0.45), sink = ss((t - K.sink) / (K.gone - K.sink)), roll = want * tip;
        const rc = Math.cos(roll), rs = Math.sin(roll), R2 = [rc * L[0] - rs * L[3], rc * L[1] - rs * L[4], 0, rs * L[0] + rc * L[3], rs * L[1] + rc * L[4], 0, 0, 0, 1];
        const head1: P2 = [R2[0] * DRIP0[0] + R2[1] * DRIP0[1], R2[3] * DRIP0[0] + R2[4] * DRIP0[1]];
        const lift: P2 = [lerp(hx0, mouth[0] + 2, tip), lerp(hy0, mouth[1] - 6, tip)], goal: P2 = [lift[0], lift[1] + sink * DIPLEN];
        P.lay = mat(R2, [goal[0] - head1[0], goal[1] - head1[1], 0]);
        q.p.hd = 0; q.p.ld = t < K.gone ? 1 : 0; q.p.wr = 0;
        const rise = ss((t - K.rise) / (K.wrap - K.rise));
        if (t >= K.rise && t < K.gone) {
          // (a thick column of honey rises out of the pot first, then bends over to the dipper's head)
          // (the honey swells low and broad over the whole pot, laps over the dipper's head like a slow wave and sinks back with it)
          const up = ss(rise) * (1 - sink * 0.85), wave = Math.sin(((t - OPEN) / LOOP) * 2 * Math.PI * 9) * 0.06;
          // (thin, it stays a small round bump inside the mouth; only once thick does it reach over the rim)
          P.col = mat([0.35 + 0.9 * Math.min(1, up / 0.6) + wave * up, 0, 0, 0, Math.max(0.22, up), 0, 0, 0, 1], [mouth[0] - 3, mouth[1] - 2, 0]); colOn = up > 0.08 ? 1 : 0;
          // (the column leans over onto the dipper's head: no strand, so nothing reads as fingers)
        }
      } else {
        LAID = null;
        // (the dunk: while the dipper's head is down in the pot it is drawn behind the pot's front rim)
        if (t >= K.dip + 0.04 && t < K.pull + 0.06) {
          // (the dipper's head goes right down behind the front rim, turned about the grip so only the handle shows)
          const R = P.hand0, J = F.rests.hand0, L = [R[0], R[1], R[2], R[3], R[4], R[5], R[6], R[7], R[8], R[9] - (R[0] * J[0] + R[1] * J[1] + R[2] * J[2]), R[10] - (R[3] * J[0] + R[4] * J[1] + R[5] * J[2]), 0];
          const gx = L[0] * GRIP0[0] + L[1] * GRIP0[1] + L[9], gy = L[3] * GRIP0[0] + L[4] * GRIP0[1] + L[10];
          const hx0 = L[0] * DRIP0[0] + L[1] * DRIP0[1] + L[9], hy0 = L[3] * DRIP0[0] + L[4] * DRIP0[1] + L[10];
          // (the head sits deep in the pot; the shaft runs from it up through his fist, so the handle stands out above the rim)
          const deep: P2 = [mouth[0] + 4, mouth[1] + 30], up0 = Math.atan2(gy - deep[1], gx - deep[0]), upA = -Math.PI / 2 + Math.max(-0.6, Math.min(0.6, up0 + Math.PI / 2)), turn = upA + Math.PI - Math.atan2(hy0 - gy, hx0 - gx), rc = Math.cos(turn), rs = Math.sin(turn);
          const R2 = [rc * L[0] - rs * L[3], rc * L[1] - rs * L[4], 0, rs * L[0] + rc * L[3], rs * L[1] + rc * L[4], 0, 0, 0, 1];
          P.lay = mat(R2, [deep[0] - (R2[0] * DRIP0[0] + R2[1] * DRIP0[1]), deep[1] - (R2[3] * DRIP0[0] + R2[4] * DRIP0[1]), 0]); q.p.hd = 0; q.p.ld = 1; }
      }
      if (t >= K.take - 0.02 && t < K.take) q.p.hd = 0;
      q.p.cl = colOn; q.p.st = A ? (whipOn ? 2 : 1) : 0; q.p.dr = !A && q.p.hd ? 1 : 0;
      if (A) { const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.max(1, Math.hypot(dx, dy)), w = Math.max(0.35, Math.min(1.3, 1.5 - len / 260)) * thin, nx = -dy / len, ny = dx / len; P.strand = mat([dx / 100, nx * w, 0, dy / 100, ny * w, 0, 0, 0, 1], [A[0], A[1], 0]); }
      // the honey on his face: lands at the snap, slides down slowly, licked off
      { const w = ((t - OPEN) % LOOP + LOOP) % LOOP; q.p.tongue = (w > 0.12 && w < 0.26) || (w > 0.36 && w < 0.48) ? 1 : 0; }
      const g = t - (K.snap + 0.1); q.p.goo = g > 0 && t < K.lick + 0.28 ? 1 : 0; q.p.gs = g > 0 ? Math.min(1, g / 2.2) : 0;
    },
    faces: {
      look: { xp: 'happy', gaze: [0.6, 0.5], act: { mouth: 'smile' } }, sneak: { xp: 'think', gaze: [0.9, 0.7], act: { mouth: 'side' } }, hush: { xp: 'think', gaze: [0, 0], act: { mouth: 'oh' } }, strain: { xp: 'excited', gaze: [-0.2, -0.7], act: { mouth: 'gasp' } }, lick: { xp: 'happy', gaze: [0, 0], act: { mouth: 'oh', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.6, shut: true } } },
      want: { xp: 'excited', gaze: [-0.3, -0.6], act: { mouth: 'oh' } }, splat: { xp: 'wow', gaze: [0.6, 0.3], act: { mouth: 'gasp' } }, feel: { xp: 'happy', gaze: [0.6, -0.4], act: { mouth: 'side' } }, pot: { xp: 'excited', gaze: [-0.9, 1], lid: 0.22, act: { mouth: 'oh' } }, glow: { xp: 'excited', gaze: [0.45, -0.1], act: { mouth: 'cheer' } }, swoon: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.75, 0.75], r: [0.75, 0.75], arch: 1, shut: true } } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.6, shut: true } } },
    },
    mood: [[0, 'look'], [K.sneak, 'sneak'], [K.hush - 0.05, 'hush'], [K.back - 0.02, 'sneak'], [K.pull, 'want'], [K.land + 0.1, 'strain'], [K.snap + 0.06, 'splat'], [K.sit + 0.3, 'bliss'], [K.lick, 'lick'], [K.lay - 0.1, 'bliss'], [K.rise - 0.05, 'glow'], [K.wrap - 0.05, 'swoon'], [K.sink - 0.05, 'bliss'], [K.eyes, 'feel'], [K.look, 'pot'], [K.grab + 0.1, 'sneak'], [K.up, 'look']],
    hands: [[[0, 'hold'], [K.let + 0.02, 'open'], [K.cheek, 'on'], [K.rise + 0.1, 'open'], [K.grab, 'open'], [K.take - 0.06, 'hold']], [[0, 'loose'], [OPEN + 0.08, 'open'], [OPEN + 0.2, 'half'], [OPEN + 0.32, 'open'], [OPEN + 0.44, 'loose'], [K.sneak, 'half'], [K.hush, 'point'], [K.back, 'half'], [K.dip, 'open'], [K.snap, 'open'], [K.sit, 'flat'], [K.lick - 0.1, 'point'], [K.cheek, 'on'], [K.feel, 'flat'], [K.grab, 'open'], [K.up, 'loose']]],
  },
};
void ({} as Frame);
