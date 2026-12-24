// The Rain Cloud (rare), worn by a boy. Black outline: a wide, lopsided cloud with a flat underside, big puffs that
// wobble on their own, two short legs in yellow rain boots and two puffy sleeves.
// The cloud has a mood of its own (its eyes sit above his face): sleepy and content, then gloomy (it sags and goes grey
// and rains on him alone, from the fringe over his forehead and from its underside onto his boots); he hugs it, it melts
// (eyes shut), goes white, puffs up and beams, and a big rainbow grows out from behind it on both sides.
// It arrives the way clouds do: drifting in low from the side, legs tucked up, then it lets down two legs and lands.
import { Egg, Lathe, View, fill, inside, mass, oval, poly, shift, type P2, type P3, type Tone } from '../../costume3d';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, type Art, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { soft, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';
import { tube } from '../../costume3d';

const WHITE: Tone = { c: '#F6F9FF', sh: '#6F86B4', op: 0.42, hi: '#FFFFFF' }, STORM: Tone = { c: '#9FAFC9', sh: '#3B4A6E', op: 0.5, hi: '#C2CEE2' };
const SLEEVE: Tone = { c: '#EEF3FD', sh: '#6F86B4', op: 0.45, hi: '#FFFFFF' }, SLEEVE_S: Tone = { c: '#B3C1D9', sh: '#3B4A6E', op: 0.5, hi: '#CCD7E8' };
const BOOT: Tone = { c: '#FFC93C', sh: '#B0560E', op: 0.42, hi: '#FFE38A' };
const DROP: Tone = { c: '#7FC4F5', sh: '#2C6FB8', op: 0.5, hi: '#D8F0FF' }, PAPER = '#FFE9D6', INK = '#2A3352';

/** Only where his face sits and how the rim's puffs turn with his head: never drawn itself. */
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-106, 46, 44, 0, -4], [-86, 76, 72, 0, -3], [-52, 96, 90, 0, -2], [-4, 102, 96, 0, 0], [40, 98, 90, 0, 2], [72, 80, 72, 0, 3], [94, 52, 46, 0, 3], [106, 0, 0, 0, 3]]);
const HOOD = new Hood({ shell: SHELL, tone: WHITE, open: [50, 53, 10], rim: [56, 59, 9], rimTone: WHITE, lining: '#B4C3DD', well: '#C9D5EA', sh: [-18, -12] });
/** The cloud's body in the picture as it stands (a boy's size): a lopsided heap, flat underneath. */
const B = 142;
const CORE_D = `M-146,${B}H150Q178,${B} 178,${B - 26}A58,58 0 0 0 146,24A64,64 0 0 0 52,-6L-56,-6A64,64 0 0 0 -146,22A60,60 0 0 0 -176,${B - 26}Q-176,${B} -146,${B}Z`;
/** Its three big puffs, each its own: they squash, wobble, swell when it is happy and sag when it is gloomy. */
const PUFFS: [P3, number][] = [[[0, -88, 10], 76], [[98, -34, -6], 56], [[-100, -30, 0], 54]], BASE_Y = 142, MID: V3 = [4, -26, 0];
/** The main puff rides on his head (its eyes are on it): where it sits in his head's picture. */
const TOP: P3 = [-2, -96, 10];
/** Its eyes, on the cloud above his face, in his head's picture. */
const EYES: P3[] = [[-16, -104, 50], [16, -104, 50]];

/** How he stands: square on his two short legs, feet apart, arms out a little from the cloud as if about to bounce. */
const STANCE: Stance<SuitPose> = { deg: -8, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 4, chest: -2, hips: -0.05, shoulders: 0.06 },
  arms: [{ s: [-100, 40, 0], e: [-142, 58, 12], h: [-172, 80, 26] }, { s: [100, 42, 0], e: [140, 60, -8], h: [170, 84, 6] }],
  legs: [[[-22, 152, 2], [-26, 176, 8], [-28, 199, 2]], [[22, 152, 0], [28, 176, 10], [32, 199, 6]]], feet: [{ yaw: 14 }, { yaw: 22 }],
  head: { x: 2, turn: 0, tilt: 3, gaze: [0, -0.2] },
} };

const egg = ([o, r]: [P3, number], v: View) => new Egg(o, [r, r * 0.92, r * 0.8]).outline(v);
/** One calm cloud shape: a single fill, one shade along its lower right edge, one light along its upper left. */
function calm(D: string[], t: Tone, dx = -14, dy = -12): string {
  const all = D.join('');
  return fill(all, t.c) + inside(all, `<path d="${all}" fill="${t.sh}" fill-opacity="${t.op * 0.8}"/>` + fill(D.map((d) => shift(d, dx, dy)).join(''), t.c) + `<path d="${D.map((d) => shift(d, 7, 6)).join('')}M-400,-400H400V400H-400Z" fill-rule="evenodd" fill="${t.hi ?? '#fff'}" fill-opacity=".7"/>`);
}
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${x},${y - 9 * k}C${x + 2 * k},${y - 4 * k} ${x + 6 * k},${y} ${x + 6 * k},${y + 4 * k}A${6 * k},${6 * k} 0 0 1 ${x - 6 * k},${y + 4 * k}C${x - 6 * k},${y} ${x - 2 * k},${y - 4 * k} ${x},${y - 9 * k}Z`;
  return mass([d], DROP, { dx: -2 * k, dy: -2 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.4 * k, 2.6 * k, 12)), '#FFFFFF', ' fill-opacity=".8"');
}
/** A splash: a little crown of water thrown up where a drop lands. */
function splashArt(x: number, y: number, k = 1): string {
  const L = (a: number, l: number) => { const r = (a * Math.PI) / 180; return `<path d="M${x + Math.cos(r) * 5 * k},${y - Math.sin(r) * 4 * k}L${x + Math.cos(r) * l * k},${y - Math.sin(r) * l * 0.8 * k}" stroke="${DROP.c}" stroke-width="${3 * k}" stroke-linecap="round"/>`; };
  return L(25, 13) + L(70, 15) + L(110, 15) + L(155, 13) + fill(poly(oval(x - 15 * k, y - 15 * k, 2.4 * k, 2.6 * k, 12)), DROP.c) + fill(poly(oval(x + 15 * k, y - 14 * k, 2.2 * k, 2.4 * k, 12)), DROP.c);
}
/** A big rainbow round the cloud, its ends in little puffs. */
function bowArt([x, y]: V3): string {
  const C = ['#FF6B6B', '#FFB347', '#FFE45C', '#7BD88F', '#6FB7FF'], R = 186, w = 11, v = new View(0);
  const bands = C.map((c, i) => { const r = R - i * w - w / 2; return `<path d="M${x - r},${y + 6}A${r},${r} 0 0 1 ${x + r},${y + 6}" stroke="${c}" stroke-width="${w + 0.6}" fill="none"/>`; }).join('');
  const end = (d: number) => mass([[0, -6, 15], [d * 14, 4, 12], [-d * 12, 6, 11], [d * 2, 10, 13]].map(([dx, dy, r]) => new Egg([x + d * (R - 2.5 * w) + dx, y + 10 + dy, 0], [r, r * 0.9, r]).outline(v)), WHITE, { dx: -4, dy: -3 });
  return bands + end(-1) + end(1);
}
/** The cloud's eyes, one drawing for each mood and look. `kind`: 0 content (soft, half open), 1 gloomy (heavy slanted lids),
 *  2 beaming (wide, two lights), 3 hugged (shut, happy arcs), 4 a blink. */
function eyeArt(v: View, kind: number, look: number, lid: string): string {
  return EYES.map((e, i) => {
    const d = i ? 1 : -1, x = v.x(e) + look * 1.5, y = e[1], big = kind === 2 ? 1.15 : 1, rx = 10.5 * big, ry = 12 * big;
    if (kind === 3) return `<path d="M${x - 9},${y + 3}Q${x},${y - 9} ${x + 9},${y + 3}" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    if (kind === 4) return `<path d="M${x - 9},${y + 1}Q${x},${y + 5} ${x + 9},${y + 1}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const white = poly(oval(x, y, rx, ry, 40)), ix = x + look * 3.2, iy = y + 2, socket = fill(poly(oval(x + 0.5, y + 1.5, rx + 2.2, ry + 2.2, 40)), INK, ' fill-opacity=".14"');
    let inner = fill(poly(oval(ix, iy, 6.4 * big, 7.4 * big, 32)), '#3B5A9A') + fill(poly(oval(ix, iy, 3.6 * big, 4.4 * big, 28)), '#1C2440') + fill(poly(oval(ix - 2.4, iy - 3, 2.4 * big, 2.6 * big, 16)), '#FFFFFF');
    if (kind === 2) inner += fill(poly(oval(ix + 2.6, iy + 3, 1.3, 1.4, 12)), '#FFFFFF') + fill(poly(oval(ix, iy + 5, 4.4, 2, 20)), '#7FA6E8', ' fill-opacity=".8"');
    // (the lid: a soft cap when content, heavy and drooping to the outside when gloomy)
    const cap = kind === 0 ? `M${x - 20},${y - 20}H${x + 20}V${y - 5}Q${x},${y - 3} ${x - 20},${y - 5}Z` : kind === 1 ? `M${x - 20},${y - 20}H${x + 20}V${y - 5 + d * 4}L${x - 20},${y - 5 - d * 4}Z` : '';
    const brow = kind === 1 ? `<path d="M${x - d * 9},${y - 19}L${x + d * 9},${y - 14}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` : '';
    return socket + inside(white, fill(white, '#FFFFFF') + inner + (cap ? fill(cap, lid) + `<path d="${cap}" fill="none"/>` : '')) + (cap ? inside(white, `<path d="${kind === 0 ? `M${x - 20},${y - 5}Q${x},${y - 3} ${x + 20},${y - 5}` : `M${x - 20},${y - 5 - d * 4}L${x + 20},${y - 5 + d * 4}`}" stroke="${INK}" stroke-width="2.4" fill="none"/>`) : '') + brow;
  }).join('');
}
/** The soft puffy edge round his face: a ring of small puffs on the cloud, turning with his head. */
function rimPuffs(v: View): string[] {
  const N = 11, out: string[] = [];
  for (let j = 0; j < N; j++) {
    const a = (j / N) * Math.PI * 2 - Math.PI / 2, top = Math.max(0, -Math.sin(a)), r = 14 + top * 4, cx = 72 * Math.cos(a), cy = 11 + 76 * Math.sin(a);
    out.push(SHELL.patch(oval(cx, cy, r, r * 0.92, 28).map(([x, y]): P2 => { const R = SHELL.at(y).a; return [(Math.asin(Math.max(-1, Math.min(1, x / R))) * 180) / Math.PI, y]; }), v));
  }
  return out;
}
const box = (x: number, y: number, w: number, h: number): [number, number, number, number] => [x, y, w, h];

// ---------- the scene
const OPEN = 2.1, LOOP = 7.6;
const T = { bounce: 0.45, plink: 1.5, pour: 1.95, up: 3.0, away: 3.3, hug: 3.75, melt: 4.4, bow: 4.6, cheer: 5.15, back: 6.6 };
const O = { drift: 1.25, legs: 1.3, land: 1.72 };
/** Down, then up on his toes, arms flung out: happy. */
const BOUNCE: Pose = { py: -8, tall: 1.04, press: -0.02, heel0: 18, heel1: 18, hp: 3, hr: -5, a0: 196, b0: 214, a1: -16, b1: -34 };
/** A drop on the nose: he stops, one hand out palm up, looks up. */
const PLINK: Pose = { py: 2, tall: 1, press: 0, heel0: 0, heel1: 0, hp: 5, hr: 4, hy: -4, a0: 134, b0: 178, w0: -10, a1: 40, b1: 62 };
/** The rain pours: shoulders up, head down, arms pulled in, knees together. */
const HUDDLE: Pose = { px: 2, py: 8, roll: 3, bend: 6, tall: 0.95, press: 0.03, hp: -5, hr: 6, hh: 3, s0: -7, s1: -7, a0: 138, b0: 278, w0: 20, a1: 42, b1: 262, w1: -20, x0: 4, x1: -4 };
/** He looks up at it. */
const LOOK: Pose = { bend: 0, py: 4, tall: 0.98, press: 0.01, hp: 6, hr: -2, hh: 0, hy: 2, s0: -3, s1: -3 };
/** Both arms round his cloud, cheek pressed to it, eyes shut. */
const HUG: Pose = { px: 0, py: 5, roll: 0, bend: 0, tall: 0.98, press: 0.02, hp: -2, hr: -9, hy: 0, hx: -2, s0: -3, s1: -3, a0: 184, b0: 104, w0: -30, a1: -4, b1: 76, w1: 30, x0: 0, x1: 0 };
/** It melts: the squeeze lets go, he looks up. */
const MELT: Pose = { px: 0, py: 2, roll: 0, tall: 1.0, press: 0, hp: 6, hr: 2, hx: 0, hy: 0, a0: 200, b0: 232, w0: 0, a1: -20, b1: -52, w1: 0 };
/** Up off the floor, both arms up. */
const CHEER: Pose = { py: -6, up: 14, tall: 1.05, press: -0.02, hp: 4, hr: -4, a0: 236, b0: 252, a1: -56, b1: -72, heel0: 10, heel1: 10 };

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
/** Rain from the fringe over his forehead (x in his head's picture, size, speed), from the cloud's underside (x in the picture),
 *  and where it splashes on the floor. */
const FACE_RAIN: [number, number, number][] = [[-44, 0.8, 1.9], [-28, 1.1, 1.6], [-12, 0.9, 2.2], [6, 1.2, 1.7], [20, 0.7, 2.4], [34, 1, 1.8], [48, 0.85, 2.1]];
const UNDER_RAIN: [number, number, number][] = [[-70, 1, 1.5], [-38, 0.8, 1.8], [-6, 1.1, 1.4], [30, 0.9, 1.7], [62, 1, 1.55], [88, 0.75, 1.9]];
const NOSE: P3 = [8, 26, 72];

export const cloud: Costume = {
  id: 'cloud', who: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [2, -30], high: 450 },
  own: (F) => ({
    ...Object.fromEntries(FACE_RAIN.map(([x], i) => [`rain${i}`, { on: 'head', at: F.inHead([x, -56, 74])[0] }])),
    ...Object.fromEntries(UNDER_RAIN.map(([x], i) => [`under${i}`, { on: 'waist', at: [x, BASE_Y + 6, 40] as V3 }])),
    ...Object.fromEntries(UNDER_RAIN.map(([x], i) => [`splash${i}`, { on: 'floor', at: [x, F.ground + 2, 40] as V3 }])),
    ...Object.fromEntries(PUFFS.map(([o], i) => [`puff${i}`, i ? { on: 'chest', at: o as V3 } : { on: 'head', at: F.inHead(TOP)[0] }])),
    nose: { on: 'head', at: F.inHead(NOSE)[0] }, body: { on: 'chest', at: MID }, puddle: { on: 'floor', at: [2, F.ground + 3, 0] as V3 }, bow: { on: 'chest', at: MID },
  }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([18, 17, 15.5, 14, 14]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const core = [CORE_D];
    const cloudArt = (t: Tone) => calm(core, t, -18, -14);
    const puffArt = ([o, r]: [P3, number], t: Tone) => calm([egg([o, r], v)], t, -12, -10);
    const near = F.near, far = F.far, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#E28A1E', { toes: [[0, 16]] }));
    const onCloud = 'body';
    const cb = box(-230, -210, 460, 370), cdeep = (x: number, y: number) => 20 + 30 * Math.sqrt(Math.max(0, 1 - (x / 170) ** 2)) + (y < -60 ? 0 : 0);
    const both = (a: Art, name: string, st: 0 | 1): Art => ({ ...a, name, when: { by: 'storm', is: st } });
    const sleeve = (i: 0 | 1): Art[] => {
      const a = k.arm(i, [17, 15, 13], SLEEVE) as Art, b = k.arm(i, [17, 15, 13], SLEEVE_S) as Art, S = F.arms[i][0];
      const lump = (t: Tone) => mass([new Egg([S[0], S[1], 0], [19, 17, 17]).outline(new View(0))], t, { dx: -6, dy: -5 });
      return [both(a, `arm${i}`, 0), both(b, `armS${i}`, 1),
        { name: `shoulder${i}`, svg: lump(SLEEVE), on: 'chest', placed: true, cell: 12, when: { by: 'storm', is: 0 } },
        { name: `shoulderS${i}`, svg: lump(SLEEVE_S), on: 'chest', placed: true, cell: 12, when: { by: 'storm', is: 1 } },
        woolCuff(k, i, SLEEVE, { open: openTo(k, i), c: 15, points: 4, tip: 7 }) as Art];
    };
    const at = (n: string) => F.own[n].at;
    return [
      ...k.floor({ rx: 76, tint: '#3B4A6E' }).slice(0, 1),
      // (the puddle the rain makes round his boots)
      { name: 'puddle', svg: fill(poly(oval(at('puddle')[0], at('puddle')[1], 88, 11, 60)), '#8FCBF2', ' fill-opacity=".9"') + fill(poly(oval(at('puddle')[0] - 22, at('puddle')[1] - 2, 30, 3.2, 30)), '#D8F0FF', ' fill-opacity=".9"'), on: 'puddle', placed: true, cell: 20, box: box(at('puddle')[0] - 92, at('puddle')[1] - 14, 184, 28), when: { by: 'wet', is: 1 } },
      // (the rainbow, behind the cloud: it grows out on both sides)
      { name: 'bow', svg: bowArt(MID), on: 'bow', placed: true, cell: 14, box: box(MID[0] - 226, MID[1] - 216, 452, 266), when: { by: 'shine', is: 1 } },
      { name: 'legFar', svg: mass([D[far]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'cloud', svg: cloudArt(WHITE), box: cb, deep: cdeep, on: onCloud, morph: [k.breath(0.04)], cell: 10, placed: true, when: { by: 'storm', is: 0 } },
      { name: 'cloudStorm', svg: cloudArt(STORM), box: cb, deep: cdeep, on: onCloud, morph: [k.breath(0.04)], cell: 10, placed: true, when: { by: 'storm', is: 1 } },
      ...PUFFS.map(([o, r], i): [P3, number] => [i ? o : (F.own.puff0.at as P3), r]).flatMap((q, i): Art[] => [
        { name: `puff${i}`, svg: puffArt(q, WHITE), on: `puff${i}`, placed: true, cell: 12, box: box(q[0][0] - q[1] - 30, q[0][1] - q[1] - 26, q[1] * 2 + 50, q[1] * 2 + 44), when: { by: 'storm', is: 0 } },
        { name: `puffS${i}`, svg: puffArt(q, STORM), on: `puff${i}`, placed: true, cell: 12, box: box(q[0][0] - q[1] - 30, q[0][1] - q[1] - 26, q[1] * 2 + 50, q[1] * 2 + 44), when: { by: 'storm', is: 1 } }]),
      // (the rain from its underside, falling straight down onto his boots, and where it splashes)
      ...UNDER_RAIN.map(([, z], i): Art => ({ name: `under${i}`, svg: dropArt(at(`under${i}`)[0], at(`under${i}`)[1], z), on: `under${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      ...UNDER_RAIN.map((_, i): Art => ({ name: `splash${i}`, svg: splashArt(at(`splash${i}`)[0], at(`splash${i}`)[1], 0.9), on: `splash${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      // (both sleeves are puffs of the cloud too, over it, so a hug is two arms wrapped round it)
      ...sleeve(0), ...sleeve(1),
      ...k.hand(0), ...k.hand(1),
      HEAD,
      // (the rain from the fringe over his forehead: straight down over his face; a splash on his nose)
      ...FACE_RAIN.map(([, z], i): Art => ({ name: `rain${i}`, svg: dropArt(at(`rain${i}`)[0], at(`rain${i}`)[1], z), on: `rain${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      { name: 'noseSplash', svg: splashArt(at('nose')[0], at('nose')[1], 0.7), on: 'nose', cell: 40, placed: true, when: { by: 'rain', is: 1 } },
    ];
  },
  head(f, v, k, s) {
    const hb = box(-150, -180, 300, 290), [well, face] = HOOD.pieces(f, v, {}) as [Art, Art, Art], hole = HOOD.hole(v), ring = rimPuffs(v);
    const rim = (t: Tone): string => `<path d="${HOOD.roll(v)}${hole}" fill-rule="evenodd" fill="${t.c}"/>` + inside(hole, `<path d="M-300,-300H300V300H-300Z${shift(hole, 0, 8)}" fill-rule="evenodd" fill="${t.sh}" fill-opacity=".3"/>`); void ring;
    const eyes: Art[] = [];
    // (its eyes: content, gloomy, beaming in three looks each; hugged; a blink)
    [0, 1, 2].forEach((kind) => [-1, 0, 1].forEach((look, j) => eyes.push({ name: `eye${kind}${j}`, svg: eyeArt(v, kind, look, kind === 1 ? '#8E9FBD' : '#DCE5F5'), on: 'head', deep: () => 60, cell: 12, box: hb, when: { by: `eye${s}`, is: kind * 3 + j } })));
    eyes.push({ name: 'eye3', svg: eyeArt(v, 3, 0, ''), on: 'head', deep: () => 60, cell: 12, box: hb, when: { by: `eye${s}`, is: 9 } }, { name: 'eye4', svg: eyeArt(v, 4, 0, ''), on: 'head', deep: () => 60, cell: 12, box: hb, when: { by: `eye${s}`, is: 10 } });
    return [well, face, { name: 'rim', svg: rim(WHITE), on: 'head', deep: HOOD.deep(v), cell: 9, box: hb, when: { by: 'stormhead', is: s * 2 } }, { name: 'rimS', svg: rim(STORM), on: 'head', deep: HOOD.deep(v), cell: 9, box: hb, when: { by: 'stormhead', is: s * 2 + 1 } }, ...eyes];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: {}, unrest: { speed: 0.9 }, breaths: 4,
    faces: {
      // (drifting in: a sly grin; landing: wide eyes)
      sly: { xp: 'happy', gaze: [0.6, -0.1] }, whee: { xp: 'excited', gaze: [0, -0.3], act: { mouth: 'cheer' } },
      grin: { xp: 'happy', gaze: [0, -0.2] }, hop: { xp: 'excited', gaze: [0.1, -0.4], act: { mouth: 'cheer' } },
      what: { xp: 'wow', gaze: [0.1, -0.9], act: { mouth: 'oh' } }, wet: { xp: 'think', gaze: [0, 0.5], act: { mouth: 'worry' } },
      sad: { xp: 'sleepy', gaze: [0, -1], act: { mouth: 'worry' } }, love: { xp: 'peace', gaze: [0, 0], act: { mouth: 'smile' } },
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
      const { t, p, P, F, C } = q, o = t - OPEN, ramp = (a: number, b: number, d: number) => soft((o - a) / d) * (1 - soft((o - b) / d));
      // (its mood: 0 content, 1 gloomy, 2 hugged, 3 beaming)
      const m = o < T.plink - 0.25 ? 0 : o < T.hug + 0.1 ? 1 : o < T.melt + 0.1 ? 2 : o < T.back + 0.3 ? 3 : 0, storm = m === 1 || m === 2 ? 1 : 0;
      p.stormhead = p.head * 2 + storm; p.storm = storm; p.rain = o > T.plink - 0.3 && o < T.melt ? 1 : 0; p.shine = o > T.bow && o < T.back + 0.45 ? 1 : 0;
      // (its eyes: which drawing, which way they look, its blinks)
      const blink = [OPEN + 0.95, OPEN + T.back + 0.8, 0.5].some((b) => Math.abs(t - b) < 0.07), look = m === 1 ? (o < T.away ? 0 : 2) : m === 0 ? (t < O.land ? 2 : 1) : 1;
      const id = blink && m !== 2 ? 10 : m === 2 ? 9 : m === 3 ? 6 + look : m === 1 ? 3 + look : look;
      F.heads.forEach((_, s) => { p[`eye${s}`] = s === p.head ? id : -1; });
      // (its puffs: they swell when it is happy, sag when gloomy, squash in the hug and in his bounces, and wobble each its own way)
      const swell = -ramp(T.plink - 0.25, T.hug + 0.1, 0.4) + 1.1 * ramp(T.melt, T.back, 0.35), hug = ramp(T.hug, T.melt, 0.25), bob = (C.py ?? 0) * 0.004 - (C.up ?? 0) * 0.002;
      // (the cloud itself stays level: it follows his chest, but only leans a touch with him, never tips)
      { const a = place(P.pelvis, F.rests.pelvis, MID), lean = 0, sq = 1 - 0.04 * hug + bob * 0.5; P.body = mat([Math.cos(lean) * (2 - sq), -Math.sin(lean) * sq, 0, Math.sin(lean) * (2 - sq), Math.cos(lean) * sq, 0, 0, 0, 1], [a[0], a[1] + 4 * hug, 0]); }
      PUFFS.forEach(([c], i) => {
        const w = Math.sin(((t - OPEN) / LOOP) * Math.PI * 2 * (6 + i * 2) + i * 2.1), sq = bob * (1 + i * 0.3), sx = 1 + 0.06 * swell + 0.05 * hug + sq * 0.8 + w * 0.02, sy = 1 + 0.08 * swell - 0.07 * hug - sq - w * 0.02;
        const at = i ? place(P.chest, F.rests.chest, c as V3) : place(P.head, F.rests.head, F.own.puff0.at); P[`puff${i}`] = mat([sx, 0, 0, 0, sy, 0, 0, 0, 1], [at[0] + w * 1.5, at[1] - 7 * swell + 5 * hug + c[1] * (1 - sy) * 0.15, 0]);
      });
      // (the rain: a first drop onto his nose, then it pours; straight down, as rain falls)
      const away = (n: string) => mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [F.own[n].at[0], 900, 0]), first = o < T.pour;
      let nose = 0;
      FACE_RAIN.forEach(([x, z, sp], i) => {
        const n = `rain${i}`; if (!p.rain || (first && i !== 3)) { P[n] = away(n); return; }
        const ph = first ? Math.min(1, Math.max(0, (o - (T.plink - 0.3)) / 0.3)) : ((o - T.pour) * sp + i * 0.37) % 1, toNose = i === 3 || i === 2, fall = toNose ? NOSE[1] + 56 : 128;
        const top = place(P.head, F.rests.head, F.own[n].at), g = Math.min(1, ph / 0.12) * (toNose && ph > 0.97 ? 0 : 1);
        P[n] = mat([g, 0, 0, 0, g, 0, 0, 0, 1], [top[0], top[1] + ph * fall, 0]);
        if (toNose) nose = Math.max(nose, first ? (o > T.plink - 0.02 ? 1 - soft((o - T.plink) / 0.25) : 0) : ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI) : 0);
        void x; void z;
      });
      const nz = place(P.head, F.rests.head, F.own.nose.at); P.nose = p.rain ? mat([nose, 0, 0, 0, nose, 0, 0, 0, 1], nz) : away('nose');
      UNDER_RAIN.forEach(([, , sp], i) => {
        const n = `under${i}`, sn = `splash${i}`; if (!p.rain || first) { P[n] = away(n); P[sn] = away(sn); return; }
        const ph = ((o - T.pour) * sp + i * 0.29) % 1, top = place(P.waist, F.rests.waist, F.own[n].at), ground = place(P.floor, F.rests.floor, F.own[sn].at);
        P[n] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [top[0], top[1] + ph * (ground[1] - top[1] - 4), 0]);
        const sp1 = ph < 0.2 && o - T.pour > 0.3 ? Math.sin((ph / 0.2) * Math.PI) : 0; P[sn] = mat([sp1, 0, 0, 0, sp1, 0, 0, 0, 1], [top[0], ground[1], 0]);
      });
      const pd = ramp(T.pour, T.melt + 0.5, 0.6); p.wet = pd > 0.01 ? 1 : 0; P.puddle = mat([pd, 0, 0, 0, pd, 0, 0, 0, 1], place(P.floor, F.rests.floor, F.own.puddle.at));
      // (the rainbow grows out from behind the cloud and sinks back)
      const g = soft((o - T.bow) / 0.45) * (1 - soft((o - T.back) / 0.4)), b = place(P.chest, F.rests.chest, MID);
      P.bow = mat([g, 0, 0, 0, g, 0, 0, 0, 1], [b[0], b[1] + (1 - g) * 40, 0]);
    }
  },
};
