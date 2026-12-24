// The Rain Cloud (rare), worn by a boy. Black outline: a big round heap of puffs with two short legs and little arms poking
// out of its sides. White and blue-grey, one accent: yellow rain boots.
// The cloud has a mood of its own (its two small eyes sit on its top puff). Its joke: the boy bounces, happy; the cloud
// sulks, goes grey and rains on him alone, right over his face; he huddles, looks up, it looks away; he hugs it; it melts,
// goes white again and puts a little rainbow over his head.
// It arrives the way clouds do: drifting in low from the side, legs tucked up, then it lets down two legs and lands.
import { Egg, Lathe, View, fill, inside, mass, oval, poly, shift, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { mix, soft, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, ankleWool, hoodEye, legTube, padFoot, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';

const WHITE: Tone = { c: '#F6F9FF', sh: '#6F86B4', op: 0.42, hi: '#FFFFFF' }, STORM: Tone = { c: '#9FAFC9', sh: '#3B4A6E', op: 0.5, hi: '#C2CEE2' };
const BASE = '#C9D5EA', BOOT: Tone = { c: '#FFC93C', sh: '#B0560E', op: 0.42, hi: '#FFE38A' }, LEG: Tone = { c: '#7F93BC', sh: '#2F3D63', op: 0.5, hi: '#A3B4D6' };
const DROP: Tone = { c: '#7FC4F5', sh: '#2C6FB8', op: 0.5, hi: '#D8F0FF' }, PAPER = '#FFE9D6';

/** The cloud's head puff round his face (a round ball), and the puffs heaped on it. */
const SHELL = new Lathe([[-100, 0, 0, 0, -4], [-94, 32, 31, 0, -4], [-76, 56, 55, 0, -3], [-44, 70, 68, 0, -2], [-4, 74, 70, 0, 0], [34, 70, 64, 0, 2], [60, 58, 52, 0, 3], [76, 40, 36, 0, 3], [84, 0, 0, 0, 3]]);
const HEAD_PUFFS: [P3, number][] = [[[0, -94, -4], 42], [[-46, -80, 0], 34], [[48, -78, -2], 36], [[-76, -36, 4], 28], [[78, -32, 0], 30], [[-74, 16, 8], 24], [[74, 18, 4], 26], [[22, -104, -16], 30]];
/** The cloud's body: a wide round heap from his neck to above his knees. */
const TORSO_UNUSED = new Lathe([[50, 30, 28], [58, 58, 54, 0, 2], [76, 78, 72, 0, 4], [100, 86, 80, 0, 6], [124, 84, 78, 0, 6], [144, 70, 64, 0, 4], [158, 42, 38, 0, 2], [164, 0, 0]]);
/** The whole cloud, one wide heap round him from above his head to his hips, in the picture as it stands (a boy's size). */
const CLOUD: [P3, number][] = [[[0, -112, -10], 60], [[-66, -86, -6], 50], [[70, -82, -8], 52], [[-120, -28, 0], 44], [[124, -22, -2], 46], [[-128, 34, 6], 42], [[130, 40, 4], 42],
  [[-84, 84, 16], 44], [[-22, 98, 26], 46], [[44, 96, 22], 46], [[98, 82, 12], 44], [[0, -10, 30], 96]], BASE_Y = 118;
const HOOD = new Hood({ shell: SHELL, tone: WHITE, open: [48, 50, 8], rim: [55, 57, 6], rimTone: { c: '#FFFFFF', sh: '#7F95C0', op: 0.38, hi: '#FFFFFF' }, lining: '#33416A', well: '#9AABCB', sh: [-18, -12] });
const EYE: EyeSpec = { at: [26, -112, 30], r: 15, dir: [0.25, -0.1, 0.96], w: 10.5, h: 10, iris: '#3B5A9A', ball: WHITE, lid: '#DCE5F5', lit: '#FFFFFF', ink: '#2A3352', slant: -4 };

/** How he stands: square on his two short legs, feet apart, arms out a little from the cloud as if about to bounce. */
const STANCE: Stance<SuitPose> = { deg: -26, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 4, chest: -2, hips: -0.05, shoulders: 0.06 },
  arms: [{ s: [-108, 44, 0], e: [-150, 62, 12], h: [-180, 84, 26] }, { s: [108, 46, 0], e: [148, 64, -8], h: [178, 88, 6] }],
  legs: [[[-22, 152, 2], [-26, 176, 8], [-28, 199, 2]], [[22, 152, 0], [28, 176, 10], [32, 199, 6]]], feet: [{ yaw: 14 }, { yaw: 22 }],
  head: { x: 2, turn: 14, tilt: 3, gaze: [0, -0.2] },
} };

const puffD = (P: [P3, number][], v: View) => P.map(([o, r]) => new Egg(o, [r, r * 0.92, r * 0.9]).outline(v));
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${x},${y - 9 * k}C${x + 2 * k},${y - 4 * k} ${x + 6 * k},${y} ${x + 6 * k},${y + 4 * k}A${6 * k},${6 * k} 0 0 1 ${x - 6 * k},${y + 4 * k}C${x - 6 * k},${y} ${x - 2 * k},${y - 4 * k} ${x},${y - 9 * k}Z`;
  return mass([d], DROP, { dx: -2 * k, dy: -2 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.4 * k, 2.6 * k, 12)), '#FFFFFF', ' fill-opacity=".8"');
}
/** A little rainbow, its five bands in an arch. */
function bowArt(x: number, y: number): string {
  const C = ['#FF6B6B', '#FFB347', '#FFE45C', '#7BD88F', '#6FB7FF'], R = 60, w = 7;
  return C.map((c, i) => { const r = R - i * w; return `<path d="M${x - r},${y}A${r},${r} 0 0 1 ${x + r},${y}" stroke="${c}" stroke-width="${w + 0.6}" fill="none" stroke-linecap="round"/>`; }).join('');
}
const box = (x: number, y: number, w: number, h: number): [number, number, number, number] => [x, y, w, h];

// ---------- the scene
const OPEN = 2.1, LOOP = 7.6;
const T = { bounce: 0.45, plink: 1.5, pour: 1.95, up: 3.0, away: 3.3, hug: 3.75, melt: 4.4, bow: 4.6, cheer: 5.15, back: 6.6 };
const O = { drift: 1.25, legs: 1.3, land: 1.72 };
/** Down, then up on his toes, arms flung out: happy. */
const BOUNCE: Pose = { py: -8, tall: 1.04, press: -0.02, heel0: 18, heel1: 18, hp: 6, hr: -5, a0: 196, b0: 214, a1: -16, b1: -34 };
/** A drop on the nose: he stops, one hand out palm up, looks up. */
const PLINK: Pose = { py: 2, tall: 1, press: 0, heel0: 0, heel1: 0, hp: 10, hr: 4, hy: -4, a0: 134, b0: 178, w0: -10, a1: 40, b1: 62 };
/** The rain pours: shoulders up, head down, arms pulled in, knees together. */
const HUDDLE: Pose = { px: 2, py: 8, roll: 3, bend: 6, tall: 0.95, press: 0.03, hp: -10, hr: 6, hh: 3, s0: -7, s1: -7, a0: 118, b0: 74, a1: 62, b1: 106, x0: 4, x1: -4 };
/** He looks up at it. */
const LOOK: Pose = { bend: 0, py: 4, tall: 0.98, press: 0.01, hp: 14, hr: -2, hh: 0, hy: 2, s0: -3, s1: -3 };
/** Both arms round his cloud, cheek pressed to it, eyes shut. */
const HUG: Pose = { px: -3, py: 6, roll: -5, bend: -2, tall: 0.97, press: 0.03, hp: -2, hr: -12, hy: -2, hx: -3, s0: 0, s1: 0, a0: 118, b0: -28, w0: 10, a1: 68, b1: 196, w1: -10, x0: 0, x1: 0 };
/** It melts: the squeeze lets go, he looks up. */
const MELT: Pose = { px: 0, py: 2, roll: 0, tall: 1.0, press: 0, hp: 12, hr: 2, hx: 0, hy: 0 };
/** Up off the floor, both arms up. */
const CHEER: Pose = { py: -6, up: 14, tall: 1.05, press: -0.02, hp: 8, hr: -4, a0: 236, b0: 252, a1: -56, b1: -72, heel0: 10, heel1: 10 };

const beats: Move[] = [
  // (the opening: drifting in from the left, low, the legs tucked up into it; down come the legs, and it lands)
  { at: -0.05, in: 0.02, feel: 'soft', to: { go: -460, up: 70, y0: -48, y1: -48, hp: 4, roll: -6 } },
  { at: 0.05, in: O.drift - 0.05, feel: 'soft', to: { go: 0, up: 56, roll: 4 } },
  { at: O.legs, in: 0.22, feel: 'pop', to: { y0: 0, y1: 0, up: 40, roll: 0 } },
  { at: O.land - 0.12, in: 0.12, feel: 'soft', to: { up: 0, press: 0.05, tall: 0.94, py: 6 } },
  { at: O.land, in: 0.3, feel: 'pop', to: { press: 0, tall: 1, py: 0, hp: 0 } },
  // (the round)
  { at: OPEN + T.bounce - 0.18, in: 0.16, feel: 'soft', to: { py: 8, press: 0.03, tall: 0.96 } },
  { at: OPEN + T.bounce, in: 0.2, feel: 'pop', to: BOUNCE },
  { at: OPEN + T.bounce + 0.42, in: 0.18, feel: 'soft', to: { py: 4, tall: 0.98, press: 0.01, heel0: 0, heel1: 0 } },
  { at: OPEN + T.bounce + 0.62, in: 0.18, feel: 'pop', to: BOUNCE },
  { at: OPEN + T.plink, in: 0.16, feel: 'snap', to: PLINK, lag: leads(0, 0.04, 0.06) },
  { at: OPEN + T.pour, in: 0.24, feel: 'snap', to: HUDDLE },
  { at: OPEN + T.up, in: 0.26, feel: 'soft', to: LOOK },
  { at: OPEN + T.hug, in: 0.3, feel: 'soft', to: HUG, lag: leads(0.04, 0, 0.06) },
  { at: OPEN + T.melt, in: 0.3, feel: 'soft', to: MELT },
  { at: OPEN + T.cheer - 0.14, in: 0.14, feel: 'soft', to: { py: 8, press: 0.04, tall: 0.95 } },
  { at: OPEN + T.cheer, in: 0.2, feel: 'pop', to: CHEER },
  { at: OPEN + T.cheer + 0.42, in: 0.18, feel: 'soft', to: { up: 0, py: 4, press: 0.02, tall: 0.98, heel0: 0, heel1: 0 } },
  { at: OPEN + T.back, in: 0.4, feel: 'soft', to: 'rest' },
];
/** Where the drops fall across his face, and the rainbow sits, in the head's picture. */
const DROPS: P2[] = [[-30, -40], [-8, -46], [16, -42], [36, -38], [-20, -44], [4, -48], [26, -44], [-40, -36]], BOW: V3 = [0, -150, 0];

export const cloud: Costume = {
  id: 'cloud', who: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [4, -10], high: 520 },
  own: (F) => ({ ...Object.fromEntries(DROPS.map(([x, y], i) => [`drop${i}`, { on: 'head', at: F.inHead([x, y, 60])[0] }])), bow: { on: 'head', at: F.inHead(BOW)[0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([18, 17, 15.5, 14, 14]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), puffs = CLOUD.map(([o, r]) => new Egg(o, [r, r * 0.9, r * 0.8]).outline(v));
    // (a cloud's flat underside, darker, and the top of a boot round each leg)
    const cut = `M-300,-300H300V${BASE_Y}H-300Z`, base = fill(poly(oval(0, BASE_Y + 150, 250, 170, 80)), BASE), cloudArt = (t: Tone, b: string) => fill(poly(oval(4, -6, 132, 110, 60)), t.c) + mass(puffs, t, { dx: -22, dy: -16, inner: b });
    const near = F.near, far = F.far, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#E28A1E', { toes: [[0, 16]] }));
    const onCloud = (p: V3) => { const u = Math.min(1, Math.max(0, (p[1] + 120) / 260)); return [['chest', 0.85 - u * 0.35], ['neck', 0.15 - u * 0.15], ['waist', u * 0.5]] as [string, number][]; };
    const cb = box(-190, -190, 380, 330), cdeep = (x: number, y: number) => 20 + 30 * Math.sqrt(Math.max(0, 1 - (x / 170) ** 2));
    return [
      ...k.floor({ rx: 76, tint: '#3B4A6E' }),
      // (both sleeves come out from under the cloud; the hands are drawn over it, so a hug lies on it)
      k.arm(0, [13, 11.5, 10], WHITE), woolCuff(k, 0, WHITE, { open: openTo(k, 0), c: 14, points: 4, tip: 7 }),
      k.arm(1, [13, 11.5, 10], WHITE), woolCuff(k, 1, WHITE, { open: openTo(k, 1), c: 14, points: 4, tip: 7 }),
      { name: 'legFar', svg: mass([D[far]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'cloud', svg: cloudArt(WHITE, base), box: cb, deep: cdeep, on: onCloud, morph: [k.breath(0.04)], cell: 10, placed: true, when: { by: 'storm', is: 0 } },
      { name: 'cloudStorm', svg: cloudArt(STORM, fill(poly(oval(0, BASE_Y + 150, 250, 170, 80)), '#7D8DAA')), box: cb, deep: cdeep, on: onCloud, morph: [k.breath(0.04)], cell: 10, placed: true, when: { by: 'storm', is: 1 } },
      ...k.hand(0), ...k.hand(1),
      HEAD,
      // (the rain: drops that fall over his face; the rainbow)
      ...DROPS.map(([x, y], i) => ({ name: `drop${i}`, svg: dropArt(F.own[`drop${i}`].at[0], F.own[`drop${i}`].at[1], 1.1), on: `drop${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      { name: 'bow', svg: bowArt(F.own.bow.at[0], F.own.bow.at[1]), on: 'bow', cell: 12, placed: true, box: box(F.own.bow.at[0] - 70, F.own.bow.at[1] - 70, 140, 76), when: { by: 'shine', is: 1 } },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), puffs = puffD(HEAD_PUFFS, v), outline = [SHELL.outline(v), ...puffs], hb = box(-140, -170, 280, 270);
    const [well, face, hood0] = HOOD.pieces(f, v, {}) as [Art, Art, Art], rim = (t: Tone) => mass([HOOD.roll(v)], t, { dx: -5, dy: -5, cut: HOOD.hole(v) }), hood = { ...hood0, svg: rim(HOOD.q.rimTone) };
    const storm = { ...hood, name: 'storm', svg: rim({ c: '#B7C4DA', sh: '#4A5A80', op: 0.45, hi: '#D4DDEC' }), when: { by: 'stormhead', is: s * 2 + 1 } };
    const white = { ...hood, box: hb, when: { by: 'stormhead', is: s * 2 } };
    void z;
    return [well, face, white, { ...storm, box: hb }, ...hoodEye(EYE, 0, v, k, s), ...hoodEye(EYE, 1, v, k, s)];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: {}, unrest: { speed: 0.9 }, breaths: 4,
    faces: {
      // (drifting in: a sly grin; landing: wide eyes)
      sly: { xp: 'happy', gaze: [0.6, -0.1] }, whee: { xp: 'excited', gaze: [0, -0.3], act: { mouth: 'cheer' } },
      grin: { xp: 'happy', gaze: [0, -0.2] }, hop: { xp: 'excited', gaze: [0.1, -0.4], act: { mouth: 'cheer' } },
      what: { xp: 'wow', gaze: [0.1, -0.9], act: { mouth: 'oh' } }, wet: { xp: 'think', gaze: [0, 0.4], act: { mouth: 'worry', lids: { l: [0.7, 0.8], r: [0.7, 0.8], shut: true } } },
      sad: { xp: 'think', gaze: [0, -1], act: { mouth: 'worry', lids: { l: [0, 0.4], r: [0, 0.4], arch: 0.2 } } }, love: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.7, 0.8], r: [0.7, 0.8], arch: -0.3, shut: true } } },
      wow: { xp: 'wow', gaze: [0.1, -1], act: { mouth: 'gasp' } }, yay: { xp: 'excited', gaze: [0, -0.6], act: { mouth: 'cheer' } }, part: { xp: 'excited', gaze: [0, -0.4], act: { mouth: 'part' } },
    },
    mood: [[0, 'sly'], [O.legs, 'whee'], [OPEN - 0.12, 'part'], [OPEN - 0.06, 'grin'], [OPEN + T.bounce - 0.1, 'grin'], [OPEN + T.bounce, 'hop'], [OPEN + T.bounce + 0.95, 'grin'],
      [OPEN + T.plink - 0.04, 'grin/shut'], [OPEN + T.plink + 0.04, 'what'], [OPEN + T.pour, 'wet'], [OPEN + T.up, 'sad'], [OPEN + T.hug, 'love'], [OPEN + T.melt + 0.1, 'part'], [OPEN + T.melt + 0.16, 'wow'],
      [OPEN + T.cheer, 'yay'], [OPEN + T.back - 0.1, 'part'], [OPEN + T.back - 0.04, 'grin'], [OPEN + T.back + 0.6, 'grin/half'], [OPEN + T.back + 0.64, 'grin/shut'], [OPEN + T.back + 0.7, 'grin']],
    hands: [[[0, 'loose'], [O.legs, 'open'], [OPEN - 0.35, 'loose'], [OPEN + T.bounce - 0.1, 'loose'], [OPEN + T.bounce, 'open'], [OPEN + T.plink, 'flat'], [OPEN + T.pour, 'fist'], [OPEN + T.hug, 'flat'], [OPEN + T.cheer, 'open'], [OPEN + T.back, 'loose']],
      [[0, 'loose'], [O.legs, 'open'], [OPEN - 0.35, 'loose'], [OPEN + T.bounce - 0.1, 'loose'], [OPEN + T.bounce, 'open'], [OPEN + T.plink, 'loose'], [OPEN + T.pour, 'fist'], [OPEN + T.hug, 'flat'], [OPEN + T.cheer, 'open'], [OPEN + T.back, 'loose']]],
    play({ C, beats, t }) {
      // (drifting, it bobs; on the floor the cloud's own breathing is slow)
      if (t < O.legs) { C.up += Math.sin(t * 7) * 5; C.roll += Math.sin(t * 5) * 2; }
      const shiver = beats(OPEN + T.pour + 0.25, 8, 0.09) * (1 - soft((t - OPEN - T.up) / 0.2)); C.px += shiver * 1.4; C.hr += shiver * 1.2;
    },
    own(q: Now) {
      const { t, p, P, F } = q, o = t - OPEN, storm = o > T.plink - 0.25 && o < T.melt + 0.1 ? 1 : 0;
      p.stormhead = p.head * 2 + storm; p.storm = storm; p.rain = o > T.plink && o < T.melt ? 1 : 0; p.shine = o > T.bow && o < T.back + 0.3 ? 1 : 0;
      // (the drops: one on his nose first, then the downpour, falling over his face onto the cloud)
      DROPS.forEach(([x, y], i) => {
        const first = o < T.pour, ph = first ? (i ? 9 : Math.min(1, (o - T.plink) / 0.25)) : ((o - T.pour) * (1.7 + (i % 3) * 0.25) + i * 0.37) % 1;
        const dy = first ? (i ? 999 : ph * 30) : ph * 130, at = place(P.head, F.rests.head, [x + (i % 2 ? 2 : -2) * ph, y + dy, 60]);
        P[`drop${i}`] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], !p.rain || (i && first) ? [F.own[`drop${i}`].at[0], 900, 0] : at);
      });
      // (the rainbow grows out from its middle and shrinks back into it)
      const g = soft((o - T.bow) / 0.3) * (1 - soft((o - T.back) / 0.3)), b = place(P.head, F.rests.head, BOW);
      P.bow = mat([g, 0, 0, 0, g, 0, 0, 0, 1], [mix(F.own.bow.at[0], b[0], 1), b[1] + (1 - g) * 30, 0]);
      // (the cloud's eyes: watching him, narrowing as it sulks, looking away, closing happy)
      watch(q, [[0, 2], [OPEN + T.bounce, 1], [OPEN + T.plink, 2], [OPEN + T.away, 3], [OPEN + T.hug + 0.3, 1], [OPEN + T.melt, 1]], [OPEN + 0.9, OPEN + T.cheer + 0.5],
        o < T.plink - 0.25 ? 0.15 : o < T.away ? 0.55 : o < T.melt ? 0.7 : 0.15);
    },
  },
};
