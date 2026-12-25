// The Pomegranate, round three, worn by a grown woman: the fruit as a wide, soft, quilted cape-dress from her shoulders to her
// shoes, pear-shaped with the weight low at the hem (a bell, never a belly), a scarf round her face with a wide edge over the
// shoulders, and a big crown of five soft points on top. Black outline: a small round head on a wide bell, the crown sticking up.
// Her feeling: she likes things in order, calmly. The joke: the crown always points at the same spot on the floor, like a compass
// needle, whatever she does to it. It turns out to be right: a seed has rolled away. She admits it with one look.
// (Stills first: pose 1, she presses the crown straight; pose 3, it springs up and pulls her onto her toes.)
import { Lathe, fill, mass, oval, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { HEAD, deepLathe, type Costume, type Move } from '../kit/build';
import { Frame, type Stance, type SuitPose } from '../kit/frame';
import { reach, type Reach } from '../kit/real';
import { Hood, clothCuff, legTube, padFoot } from '../kit/parts';
import { cuffLine, inkArm, lit, turned } from '../kit/stuff';
import { tube } from '../../costume3d';
import { mat, place } from '../../rig/skeleton';

const INK = '#4A0A1C';
const RUBY: Tone = { c: '#B8183A', sh: '#6A0A22', op: 0.48, hi: '#E2445E', back: '#8A1030', ink: INK, inkW: 1.6 };
const SLEEVE: Tone = { ...RUBY, c: '#A8163A', hi: '#D23A56' };
const SCARF: Tone = { c: '#F6EFD8', sh: '#B9AE86', op: 0.42, hi: '#FFFFFF', ink: '#6A5A34', inkW: 1.4 };
const MINT: Tone = { c: '#D6E8C8', sh: '#93AE80', op: 0.42, hi: '#F4FFEC', ink: '#4E6A40', inkW: 1.4 };
const CROWN: Tone = { c: '#9C1432', sh: '#560818', op: 0.5, hi: '#D8405A', ink: INK, inkW: 1.6 };
const STOCK: Tone = { c: '#5A1230', sh: '#2A0616', op: 0.5, ink: INK, inkW: 1.3 };
const SHOE: Tone = { c: '#F6EFD8', sh: '#B9AE86', op: 0.42, hi: '#FFFFFF', ink: '#6A5A34', inkW: 1.4 };
const PAPER = '#C4EBC0', SEED = '#E0244E', SEEDHI = '#FFC2CE', PITH = '#FFE6D2';

/** The cape-dress: narrow at her shoulders, then a soft bell that keeps widening down to the hem (pear, weight low), never a waist. */
const GOWN = new Lathe([[58, 22, 20], [68, 38, 32, 0, 0], [84, 50, 42, 0, 1], [104, 60, 50, 0, 2], [126, 70, 58, 0, 3], [148, 80, 66, 0, 3], [168, 90, 74, 0, 3], [184, 96, 79, 0, 2], [194, 96, 79, 0, 1], [199, 0, 0]]);
/** The scarf round her face, and its wide edge lying over her shoulders like a short cape. */
const SHELL = new Lathe([[-72, 0, 0, 0, -4], [-68, 28, 27, 0, -4], [-56, 48, 46, 0, -3], [-36, 60, 57, 0, -2], [-14, 64, 60, 0, 0], [24, 62, 58, 0, 1], [46, 56, 52, 0, 2], [58, 48, 44, 0, 2], [64, 38, 34, 0, 2], [66, 28, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: SCARF, open: [48, 46, 13], rim: [55, 53, 12], rimTone: MINT, lining: '#8A7A52', well: '#A8986A', sh: [-20, -10] });
const CAPE = new Lathe([[56, 20, 18], [62, 40, 34, 0, 0], [72, 56, 46, 0, 1], [84, 64, 52, 0, 2], [92, 66, 54, 0, 2], [96, 0, 0]]);

/** How she stands at rest: calm, weight on one foot, hands loosely together at the front, high under her chest. */
const STANCE: Stance<SuitPose> = { deg: -18, kid: false, pose: {
  still: true, xp: 'kind', post: { hip: 6, chest: 4, hips: 0.06, shoulders: -0.04 },
  arms: [{ s: [-34, 76, 0], e: [-60, 108, 16], h: [-30, 92, 44], hand: 'palm' }, { s: [34, 76, 0], e: [56, 110, 10], h: [28, 94, 40], hand: 'palm' }],
  legs: [[[-16, 150, 2], [-20, 174, 10], [-22, 199, 4]], [[16, 150, 0], [24, 174, 10], [30, 199, 2]]], feet: [{ yaw: -10 }, { yaw: 18, heel: 0.3 }],
  head: { x: 0, turn: -8, tilt: 6, gaze: [0, 0] },
} };

const ss = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** On her toes the dress still falls to her shoes (param `drop`). */
const DROP = { by: 'drop', d: (p: [number, number, number]): [number, number, number] => [0, Math.max(0, p[1] - 120) * 0.4, 0] };
/** Pressed down, the bell goes wide and low (param `wide`); pulled up, narrow and long (negative). */
const WIDE = { by: 'wide', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 70) / 110); return [p[0] * 0.34 * k, 0, p[2] * 0.2 * k]; } };
/** The hem in a soft wave, never a lampshade edge. */
const WAVE = { by: 'wave', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 176) / 20), th = Math.atan2(p[2], p[0]); return [0, k * 5 * Math.sin(th * 2.6 + 0.4), 0]; } };
const GROUND = 199;

/** The crown: a pomegranate's own calyx, big: a soft cup that flares open into five rounded points (two behind, three in
 *  front), drawn standing on (0, 0). Soft points like ears, never leaves. */
const K = 1.35;
function crownArt(): string {
  const f = (n: number) => (n * K).toFixed(1);
  const point = (x: number, y: number, a: number, L: number, w: number) => {
    const r = (a * Math.PI) / 180, ux = Math.sin(r), uy = -Math.cos(r), nx = -uy, ny = ux, tx = x + ux * L, ty = y + uy * L;
    return `M${f(x + nx * w)},${f(y + ny * w)}C${f(x + nx * w * 0.8 + ux * L * 0.55)},${f(y + ny * w * 0.8 + uy * L * 0.55)} ${f(tx + nx * 9)},${f(ty + ny * 9)} ${f(tx)},${f(ty)}C${f(tx - nx * 9)},${f(ty - ny * 9)} ${f(x - nx * w * 0.8 + ux * L * 0.55)},${f(y - ny * w * 0.8 + uy * L * 0.55)} ${f(x - nx * w)},${f(y - ny * w)}Z`;
  };
  const cup = `M${f(-14)},${f(10)}C${f(-17)},${f(-8)} ${f(-24)},${f(-22)} ${f(-30)},${f(-32)}C${f(-14)},${f(-25)} ${f(14)},${f(-25)} ${f(30)},${f(-32)}C${f(24)},${f(-22)} ${f(17)},${f(-10)} ${f(14)},${f(10)}C${f(8)},${f(14)} ${f(-8)},${f(14)} ${f(-14)},${f(10)}Z`;
  const back = [point(-12, -36, -10, 20, 9), point(12, -36, 10, 20, 9)];
  const front = [point(-24, -31, -26, 21, 11), point(0, -28, 0, 24, 12), point(24, -31, 26, 21, 11)];
  const hollow = `<ellipse cx="0" cy="${f(-32)}" rx="${f(22)}" ry="${f(6)}" fill="#3A0614"/>`;
  const backArt = mass(back, { ...CROWN, c: '#7A0E26' }, { dx: 0, dy: 0 });
  const frontArt = mass([cup, ...front], CROWN, { dx: 3, dy: 3, over: `<path d="M${f(-12)},${f(-6)}C${f(-5)},${f(-3)} ${f(5)},${f(-3)} ${f(12)},${f(-6)}" stroke="${CROWN.hi}" stroke-width="3" fill="none" opacity=".8"/><path d="M${f(-27)},${f(-34)}L${f(-36)},${f(-46)}M0,${f(-32)}L0,${f(-46)}M${f(27)},${f(-34)}L${f(36)},${f(-46)}" stroke="${CROWN.hi}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>` });
  return backArt + hollow + frontArt;
}
/** One seed: a ruby drop with a highlight. */
const seedSvg = (x: number, y: number, r: number, a = 0) => `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,${-r * 1.25}C${r * 0.9},${-r * 0.6} ${r},${r * 0.5} 0,${r}C${-r},${r * 0.5} ${-r * 0.9},${-r * 0.6} 0,${-r * 1.25}Z" fill="${SEED}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.35}" rx="${r * 0.26}" ry="${r * 0.4}" fill="${SEEDHI}"/></g>`;
/** The lost seed on the floor, shining. */
const LOST: [number, number] = [-168, GROUND - 8];
const lostArt = () => `<g><circle cx="${LOST[0]}" cy="${LOST[1]}" r="18" fill="#FFF6C8" opacity=".55"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M${LOST[0]},${LOST[1]}l${(Math.sin(a * Math.PI / 180) * 20).toFixed(1)},${(-Math.cos(a * Math.PI / 180) * 20).toFixed(1)}" stroke="#FFF6C8" stroke-width="2" stroke-linecap="round" opacity=".8"/>`).join('')}${seedSvg(LOST[0], LOST[1], 7, 30)}</g>`;

const OPEN = 0, LOOP = 6;
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** 1: tilted, leaning away to her left, one hand pressing the crown straight (polite), the other out for balance.
 *  3: stretched, up on her toes, pulled up by the crown that springs up, one hand still holding it, the other trailing low. */
const RAW: Raw[] = [
  { body: { px: 18, py: 4, roll: 16, bend: 8, bend2: 6, hr: 10, hy: 4, tall: 0.98, x0: -22, x1: 22, heel1: 30 }, hands: [{ at: [20, -70], on: 'world', z: 10 }, { at: [128, 100], on: 'world', z: -6 }] },
  { body: { px: -6, py: -36, roll: -6, bend: -6, bend2: -4, hr: -16, hy: -4, tall: 1.18, x0: -8, x1: 10, heel0: 60, heel1: 60 }, hands: [{ at: [-104, -150], on: 'world', z: 6 }, { at: [84, 124], on: 'world', z: -8 }] },
];
export const PG_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const P = PG_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(0.001, 0.01, 'rest'), at(0.6, 0.5, P[0]), at(3.0, 0.4, P[1]), at(5.4, 0.5, 'rest')];
/** Where the crown points, degrees from straight up (positive: to her right, our left): 1 tipped to the seed though she presses; 3 straight up. */
const TIPS: [number, number][] = [[0, 0], [0.6, 0], [1.1, -65], [3.0, -65], [3.3, 0], [5.4, 0], [5.9, 0]];
const tipAt = (t: number) => { for (let i = 1; i < TIPS.length; i++) if (t < TIPS[i][0]) { const [a, x] = TIPS[i - 1], [b, y] = TIPS[i]; return x + (y - x) * ss((t - a) / (b - a)); } return 0; };
const TOP: [number, number, number] = [-6, -74, 0];

export const pomegranate3: Costume = {
  own: () => ({ crown: { on: 'world', at: [0, 0, 0] }, lost: { on: 'world', at: [0, 0, 0] } }),
  id: 'pomegranate3', who: { body: 1, skin: 3, hair: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [-30, -20], high: 560 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#C8B88A', { toes: [[0, 15]] }));
    const B = turned(GOWN, v, 0.36);
    // (quilting: soft ribs from the shoulders down like a pomegranate's, and rows across, puffed between)
    const ribs = [-70, -40, -12, 16, 44, 72].map((th) => GOWN.line([[th, 70], [th + 2, 120], [th + 4, 190]], v)).join('');
    const rows = [110, 142, 172].map((y) => GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, y + 2 * Math.sin(i * 0.9)] as [number, number]), v)).join('');
    const blush = GOWN.decal(-34, 132, oval(0, 0, 30, 40, 24, -10), v);
    // (the slit at her side where the seeds sparkle in rows)
    const slit = GOWN.decal(46, 136, oval(0, 0, 13, 40, 24), v), slitIn = GOWN.decal(46, 136, oval(0, 0, 9, 35, 24), v);
    const seeds = [[-3, -24], [3, -12], [-3, 0], [3, 12], [-3, 24], [3, 32]].map(([x, y]) => GOWN.decal(46 + x * 0.5, 136 + y, oval(0, 0, 3.6, 4.6, 10), v)).join('');
    const hem = GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 188 + 2 * Math.sin(i * 1.3)] as [number, number]), v);
    const over = fill(blush, '#F49A7C', ' fill-opacity=".55"') + `<path d="${ribs}" fill="none" stroke="${RUBY.sh}" stroke-width="3" stroke-opacity=".5" stroke-linecap="round"/>` + `<path d="${rows}" fill="none" stroke="${RUBY.sh}" stroke-width="2.5" stroke-opacity=".3" stroke-linecap="round" stroke-dasharray="2 9"/>` +
      fill(slit, PITH) + fill(slitIn, '#7A0C24') + fill(seeds, SEED) + `<path d="${hem}" fill="none" stroke="${RUBY.hi}" stroke-width="3" stroke-opacity=".7"/>`;
    const gown = mass([GOWN.outline(v)], RUBY, { ...lit(B, 'cloth', RUBY, { k: 0.8 }), over, cast: [head] });
    const C = turned(CAPE, v, 0.36), cape = mass([CAPE.outline(v)], SCARF, { ...lit(C, 'cloth', SCARF, { k: 0.7 }), over: `<path d="${CAPE.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 90] as [number, number]), v)}" fill="none" stroke="${MINT.c}" stroke-width="6"/>` });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [21, 19, 16], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: SCARF, trim: MINT.c, w: [16, 18.5], long: 12, back: 9 });
    return [
      ...k.floor({ rx: 84, tint: '#6A1030' }),
      { name: 'lost', svg: lostArt(), on: 'lost', placed: true, cell: 6, box: [-260, 120, 200, 120] as [number, number, number, number] },
      leg(far), foot(far), leg(near), foot(near),
      { name: 'gown', svg: gown, deep: k.deep(deepLathe(GOWN, v)), on: (p) => F.trunk(p[1]), morph: [k.breath(), DROP, WIDE, WAVE], cell: 5 },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      { name: 'cape', svg: cape, deep: k.deep(deepLathe(CAPE, v)), on: (p) => F.trunk(p[1]), cell: 5 },
      HEAD,
      { name: 'crown', svg: crownArt(), on: 'crown', placed: true, cell: 5, box: [-80, -90, 160, 110] as [number, number, number, number] },
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
    ];
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    const [well, face, hood] = HOOD.pieces(f, v, { paint: lit(T, 'cloth', SCARF, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
    return [well, face, hood];
  },
  play: { open: OPEN, loop: LOOP, base: {}, beats, lag: {}, own(q) {
    // (the crown sits on the head and turns with it, then by its own tip)
    const H = q.P.head, ang = (tipAt(q.t) * Math.PI) / 180, c = Math.cos(ang), s = Math.sin(ang), Z = [c, -s, 0, s, c, 0, 0, 0, 1];
        q.P.crown = mat(Z, place(H, q.F.rests.head, TOP));
    q.P.lost = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    q.p.wave = 1; q.p.drop = ss(-(q.C.py ?? 0) / 14); q.p.wide = 0;
  }, faces: {
    kind: { xp: 'happy', act: { mouth: 'smile' } },
    firm: { xp: 'think', act: { mouth: 'flat' } },
    wow: { xp: 'wow', act: { mouth: 'oh' } },
  }, mood: [[0, 'kind'], [3.2, 'wow'], [5.6, 'kind']], hands: [[[0, 'flat'], [3.0, 'open']], [[0, 'open']]] },
};
