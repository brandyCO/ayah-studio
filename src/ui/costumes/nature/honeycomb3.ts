// The Honeycomb, round three, worn by a boy: a soft quilted suit sewn as honeycomb, every cell a little cushion, so the whole
// suit bends with him; a snug hood glazed with honey that runs down it in fat drips; a honey dipper in his hand, a clay pot at
// his feet. Black outline: a round puffed body, a dome of honey on the head, the dipper's knob up in the air.
// His feeling: honey is the best thing in the world and it is always just out of reach. The joke: he stalks the pot, stretches
// for the drop, it lands on his nose, and he sits down where he is, perfectly happy, licking the dipper.
import { Lathe, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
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
const SUIT = new Lathe([[54, 22, 20], [62, 36, 32, 0, 1], [76, 47, 42, 0, 3], [96, 54, 50, 0, 5], [118, 58, 54, 0, 6], [138, 56, 52, 0, 4], [152, 50, 46, 0, 2], [162, 36, 32], [167, 0, 0]]);
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-112, 16, 15, 0, -4], [-108, 32, 30, 0, -4], [-102, 42, 40, 0, -4], [-62, 66, 62, 0, -2], [-46, 74, 70, 0, -1], [-38, 75, 71, 0, -1], [-28, 73, 69, 0, 0], [20, 63, 59, 0, 1], [44, 54, 50, 0, 2], [56, 46, 42, 0, 2], [62, 36, 32, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: WAX, open: [51, 52, 6], rim: [59, 60, 6], rimTone: { ...HONEY, c: '#E7951E', hi: '#FFD57A' }, lining: '#6E2C04', well: '#8E4208', sh: [-22, -10] });

type Cell = [number, number, 0 | 1 | 2];
/** Big honeycomb cells laid on a round surface, sharing their walls: [angle round, height, kind] (0 wax, 1 full of honey,
 *  2 empty, dark inside). Each is a whole closed hexagon of radius `r`, its wall drawn round it, its inside sunk in. */
function combCells(L: Lathe, v: Parameters<typeof turned>[1], list: Cell[], r: number) {
  const deg = (u: number, y: number) => (u * 180) / (Math.PI * Math.max(8, L.at(y).a));
  const hex = (c: number, y: number, rr: number): P2[] => Array.from({ length: 6 }, (_, k) => { const a = ((60 * k - 90) * Math.PI) / 180, yy = y + Math.sin(a) * rr; return [c + deg(Math.cos(a) * rr, yy), yy]; });
  let walls = '', wax = '', honey = '', dark = '', shine = '';
  for (const [c, y, kind] of list) {
    if (L.face(c, y, v) < 0.12) continue;
    walls += L.patch(soften(hex(c, y, r), 1.6), v);
    const inner = L.patch(soften(hex(c, y, r * 0.8), 2), v);
    if (kind === 1) { honey += inner; shine += L.decal(c - deg(r * 0.28, y), y - r * 0.3, oval(0, 0, r * 0.2, r * 0.13, 14, -24), v); }
    else if (kind === 2) dark += inner;
    else wax += inner;
  }
  return fill(walls, '#E09A2E') + fill(wax, '#F3B940') + fill(dark, '#7A3608')
    + fill(honey, HONEY.c) + line(walls, LINE, 2.2, ' stroke-opacity=".85"') + line(honey + wax + dark, SEAM, 1.6) + fill(shine, SHINE, ' fill-opacity=".85"');
}

/** The wooden dipper, in its own space: 0,0 where it is held, along +x. */
function dipperArt(drip = 1): string {
  const handle = poly([[-34, -3.4], [56, -4], [56, 4], [-34, 3.4]]), end = poly(oval(-34, 0, 4.6, 4.6, 20)), neck = poly([[54, -5.6], [62, -5.6], [62, 5.6], [54, 5.6]]);
  // (the head: five wooden ridges, each a fat ring, the grooves between them dark)
  const ring = (x: number, h: number) => poly(oval(x, 0, 4.6, h, 24)), ridges = [66, 74.5, 83, 91.5, 99].map((x, i) => ring(x, 11 + [0, 2, 3, 2, 0][i]));
  const grooves = line([70.3, 78.8, 87.3, 95.8].map((x, i) => `M${x},${-12 - [1, 2.5, 2.5, 1][i]}L${x},${12 + [1, 2.5, 2.5, 1][i]}`).join(''), '#4E2410', 2.2, ' stroke-opacity=".75"');
  // (honey all over the far half of the head, a fat drop hanging from its lower side)
  const coat = `M86,-15Q100,-17 105,-8Q109,2 104,10Q100,14 97,13Q96,${13 + 9 * drip} 92,${17 + 12 * drip}Q88,${19 + 13 * drip} 87,${14 + 9 * drip}Q86,12 88,10Q83,4 83,-3Q83,-11 86,-15Z`;
  return mass([handle, end, neck], WOOD, { dx: 2, dy: 3 }) + mass(ridges, WOOD, { dx: 2, dy: 3, marks: grooves }) + mass([coat], HONEY, { dx: 2, dy: 4 })
    + line('M89,-12Q97,-14 102,-9', SHINE, 2.4) + line('M-28,-1.6L50,-2', '#D8955A', 1.6);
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
  still: true, xp: 'happy', post: { hip: 10, chest: -8, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-40, 80, 0], e: [-84, 104, 14], h: [-96, 62, 26], hand: 'grip' }, { s: [40, 80, 0], e: [76, 118, 8], h: [104, 100, 26], hand: 'palm' }],
  legs: [[[-18, 156, 2], [-26, 178, 12], [-26, 199, 4]], [[18, 156, 0], [30, 178, 10], [36, 199, 2]]], feet: [{ yaw: -8 }, { yaw: 26 }],
  head: { x: 0, turn: -8, tilt: 8, gaze: [-0.5, -0.5] },
} };
const HOLD: Shape = { ...HANDS.fist, tilt: 0.1, F: [[10.6, 14.5, -0.05, 6.4], [1.6, 16.5, -0.02, 6.6], [-7.4, 15, 0, 6.3], [-15.2, 11.4, 0.04, 5.5]], from: 5, curl: 0.35, bend: 0.4, thin: 0.4, thumb: [[-10, 9], [-3, 20], [7, 25], [18, 22]], tw: [7.2, 6.2], over: true };
/** Where the dipper sits in the hand at rest, and which way it points (degrees). */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 16, w[1] + Math.sin(a) * 16] as P2 }; };
const BODY_CELLS: Cell[] = [[-34, 92, 0], [0, 92, 1], [34, 92, 0], [-51, 120.5, 1], [-17, 120.5, 2], [17, 120.5, 0], [51, 120.5, 0], [-34, 149, 0], [0, 149, 1], [34, 149, 0]];
const HOOD_CELLS: Cell[] = [[-74, -30, 0], [-96, -4, 1], [-72, 22, 0], [74, -30, 1], [96, -4, 0], [72, 22, 2], [-120, -30, 0], [120, -30, 0], [0, -76, 0]];
const DIP = -100, POT: P2 = [-118, 201];

// ---- the key poses (stills first; the film is made from them once they pass)
/** Stalking the pot: down on bent knees, hips back, chest over the front foot, the dipper cocked back behind his head. */
const SNEAK: Pose = { px: 20, py: 26, roll: -22, bend: -10, bend2: -8, twist: -4, tall: 0.95, press: 0.04, hr: -8, hy: -30, hp: 12, hh: 6, s0: -6, s1: 2, a0: 118, b0: 256, w0: 0, a1: 150, b1: 176, x0: -16, y0: 0, heel0: 0, x1: 40, y1: 0, heel1: 40 };
/** Reaching for the drop: up on the toes of one foot, the other leg back, one long arch from the toes to the dipper held high, head back, mouth open under it. */
const STRETCH: Pose = { px: -18, py: -12, roll: -14, bend: -4, bend2: -8, twist: -4, tall: 1.1, press: -0.04, hr: 4, hy: -6, hp: -22, hh: -6, s0: -12, s1: 4, a0: 238, b0: 244, w0: 0, a1: 24, b1: 8, x0: -14, y0: 0, heel0: 46, x1: 42, y1: -40, heel1: 30 };
/** Splat on the nose: knees buckle, hips go back, shoulders up, the free arm flung out wide, one foot off the floor. */
const SPLAT: Pose = { px: 22, py: 14, roll: 24, bend: 10, bend2: 10, twist: 6, tall: 0.97, press: 0.03, hr: 16, hy: 4, hp: -14, hh: -8, s0: -14, s1: -14, a0: 214, b0: 286, w0: 0, a1: -28, b1: -84, x0: -34, y0: -22, heel0: -20, x1: 24, y1: 0, heel1: 0 };
/** Sat down where he stood: bottom on the floor, knees up, leaning back on his free hand, the dipper at his mouth. */
const SIT: Pose = { px: 6, py: 58, roll: 26, bend: 8, bend2: 6, twist: 4, tall: 0.96, press: 0, hr: -10, hy: -4, hp: 6, hh: 2, s0: 2, s1: -4, a0: 120, b0: 200, w0: 0, a1: 74, b1: 66, w1: -70, x0: -56, y0: 0, heel0: 0, x1: -22, y1: 0, heel1: 0 };
const POSES: [string, Pose][] = [['sneak', SNEAK], ['stretch', STRETCH], ['splat', SPLAT], ['sit', SIT]];
const beats: Move[] = [{ at: 0.001, in: 0.01, feel: 'soft', to: 'rest' }, ...POSES.map(([, p], i): Move => ({ at: 1 + i * 1.5, in: 0.3, feel: 'soft', to: p })), { at: 7, in: 0.4, feel: 'soft', to: 'rest' }];

export const honeycomb3: Costume = {
  id: 'honeycomb3', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [10, -10], high: 440 },
  own: () => ({ pot: { on: 'world', at: [POT[0], POT[1], 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([22, 21, 18.5, 16, 15]), leg = (i: 0 | 1) => {
      const pts = L.pts(legs[i]), T = turned({ pts, w: L.w }, v, i === far ? 0.5 : 0.36), [, kn] = legs[i].map((p) => v.at(p)), q = i ? 1 : -1;
      const crease = leaf(soften([[kn[0] - q * 12, kn[1] - 2], [kn[0] - q * 2, kn[1] + 3], [kn[0] + q * 8, kn[1] + 1]], 6), 2.6);
      return { name: `leg${i}`, svg: mass([tube(pts, L.w, v, 9)], WAX, { ...lit(T, 'cloth', WAX, { k: 0.7 }), cast: i === far ? [shift(tube(L.pts(legs[near]), L.w, v, 9), -6, -3)] : [], marks: fill(crease, WAX.ink!, ' fill-opacity=".55"') }), on: (p: P3) => F.leg(i, p[0], p[1]), cell: 5 };
    };
    const boot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#E9B66A', { toes: [[0, 15]] }));
    const B = turned(SUIT, v, 0.36), bib = SUIT.patch(soften([[-115, 56], [-60, 58], [0, 60], [60, 58], [115, 56], [112, 72], [100, 84], [92, 96], [86, 86], [74, 78], [60, 82], [50, 98], [42, 102], [36, 84], [20, 80], [12, 104], [2, 112], [-6, 102], [-10, 82], [-26, 80], [-34, 94], [-42, 96], [-48, 80], [-64, 78], [-78, 90], [-86, 94], [-92, 80], [-108, 72]], 3), v);
    const suit = mass([SUIT.outline(v)], WAX, { ...lit(B, 'cloth', WAX, { k: 0.8 }), over: combCells(SUIT, v, BODY_CELLS, 19), cast: [head] });
    const glaze = mass([bib], HONEY, { dx: -4, dy: -3, cast: [head], shine: line(SUIT.line([[-44, 64], [-20, 67], [4, 67]], v), SHINE, 3.4) + fill(SUIT.decal(-30, 84, oval(0, 0, 3, 4, 14), v), SHINE) });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [19, 17, 14.5], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 11, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: HONEY, trim: '#FFD27A', w: [15, 17.6], long: 14, back: 10 });
    const { a, at } = held(F), r = (a * 180) / Math.PI + DIP + 90, dip = `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(1.15 * F.k).toFixed(3)})">${dipperArt()}</g>`;
    return [
      ...k.floor({ rx: 70, tint: '#3A2A10' }), { name: 'pot', svg: `<g transform="translate(${POT[0]} ${POT[1]})">${potArt()}</g>`, on: 'pot', placed: true, plain: true, cell: 8, box: [POT[0] - 50, POT[1] - 80, 100, 92] },
      leg(far), boot(far), leg(near), boot(near),
      { name: 'suit', svg: suit, deep: k.deep(deepLathe(SUIT, v)), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 6 },
      ...sleeve(far), ...k.hand(far === 0 ? 0 : 1, { k: 1, shapes: { hold: HOLD }, tone, part: far === 0 ? 'back' : undefined }), cuff(far),
      ...(far === 0 ? [{ name: 'dipper', svg: dip, on: 'hand0', placed: true, cell: 10 }, ...k.hand(0, { k: 1, shapes: { hold: HOLD }, tone, part: 'front' })] : []),
      HEAD,
      ...sleeve(near), { name: 'yoke', svg: glaze, deep: (x: number, y: number) => k.deep(deepLathe(SUIT, v))(x, y) + 4, on: (p: P3) => F.trunk(p[1]), cell: 6 }, ...k.hand(near, { k: 1, shapes: { hold: HOLD }, tone, part: near === 0 ? 'back' : undefined }),
      ...(near === 0 ? [{ name: 'dipper', svg: dip, on: 'hand0', placed: true, cell: 10 }, ...k.hand(0, { k: 1, shapes: { hold: HOLD }, tone, part: 'front' })] : []), cuff(near),
    ];
  },
  head(f, v) {
    const u = v, T = turned(SHELL, u, 0.36);
    // (honey poured over the crown: a glossy cap that follows the hood round, its lower edge running down in fat drips)
    const edge: [number, number][] = [[-180, -70], [-150, -74], [-120, -68], [-104, -52], [-96, -70], [-76, -80], [-58, -76], [-46, -58], [-40, -50], [-32, -62], [-18, -82], [0, -86], [16, -82], [26, -64], [32, -54], [40, -66], [56, -80], [76, -76], [92, -60], [100, -50], [108, -66], [124, -74], [150, -72], [180, -70]];
    const cap = SHELL.patch(soften([[-180, -111.5], [180, -111.5], ...edge.slice().reverse()] as P2[], 4), u), shine = line(SHELL.line([[-50, -92], [-30, -98], [-8, -101]], u), SHINE, 4.4) + fill(SHELL.decal(-40, -50, oval(0, 0, 2.6, 3.4, 14), u), SHINE) + fill(SHELL.decal(34, -54, oval(0, 0, 2.4, 3, 14), u), SHINE);
    const [well, own, hood] = HOOD.pieces(f, u, { paint: { ...lit(T, 'cloth', WAX, { k: 0.8 }), over: combCells(SHELL, u, HOOD_CELLS, 19) } as never });
    const glaze = { name: 'glaze', svg: inside(SHELL.outline(u), mass([cap], HONEY, { dx: -5, dy: -4, cut: HOOD.roll(u), shine })), deep: (x: number, y: number) => HOOD.deep(u)(x, y) + 2, on: 'head', cell: 8 };
    // (the honey's second shape: a thick spill off the back corner of the hood, hanging like a heavy tail)
    const S = 'M10,-108Q50,-112 74,-92Q98,-70 106,-38Q111,-16 108,6Q105,24 110,40Q118,58 122,76Q125,94 114,102Q102,108 94,98Q86,88 92,72Q96,58 92,46Q86,30 86,10Q86,-12 78,-30Q68,-52 52,-68Q34,-84 10,-90Z';
    const spill = { name: 'spill', svg: mass([S], HONEY, { dx: -4, dy: -3, shine: line('M78,-84Q94,-62 100,-34Q104,-10 104,16', SHINE, 3.2) + fill(poly(oval(110, 86, 3.4, 4.6, 14)), SHINE) + mass([poly(oval(104, 122, 6, 8, 20))], HONEY, { dx: -1, dy: -1 }) + fill(poly(oval(102, 119, 1.8, 2.4, 10)), SHINE) }), deep: (x: number, y: number) => HOOD.deep(u)(x, y) - 8, on: 'head', cell: 8 };
    void inside;
    return [spill, well, own, hood, glaze];
  },
  play: {
    open: 0.5, loop: 7.5, base: {}, beats, lag: {},
    faces: {
      look: { xp: 'happy', gaze: [-0.5, -0.32], act: { mouth: 'smile' } }, sneak: { xp: 'think', gaze: [-0.8, 0.5], act: { mouth: 'side' } },
      want: { xp: 'excited', gaze: [-0.3, -0.6], act: { mouth: 'oh' } }, splat: { xp: 'wow', gaze: [0, -0.2], act: { mouth: 'gasp' } }, bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.6, shut: true } } },
    },
    mood: [[0, 'look'], [1, 'sneak'], [2.5, 'want'], [4, 'splat'], [5.5, 'bliss'], [7, 'look']],
    hands: [[[0, 'hold']], [[0, 'loose'], [1, 'half'], [2.5, 'open'], [4, 'open'], [5.5, 'flat'], [6.7, 'flat'], [7, 'loose']]],
  },
};
void ({} as Frame);
