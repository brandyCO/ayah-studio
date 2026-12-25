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
const GOWN = new Lathe([[58, 24, 22], [63, 46, 40, 0, 0], [70, 64, 56, 0, 1], [80, 80, 70, 0, 2], [94, 93, 81, 0, 3], [110, 102, 89, 0, 3], [128, 107, 93, 0, 3], [146, 107, 93, 0, 3], [162, 103, 90, 0, 3], [172, 97, 85, 0, 2], [180, 92, 81, 0, 2], [186, 87, 77, 0, 1], [190, 81, 72, 0, 1], [193, 72, 64, 0, 1], [195, 58, 52, 0, 0], [196, 0, 0]]);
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
const DROP = { by: 'drop', d: (p: [number, number, number]): [number, number, number] => [0, 0, 0] };
/** Pressed down, the bell goes wide and low (param `wide`); pulled up, narrow and long (negative). */
const WIDE = { by: 'wide', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 70) / 110); return [p[0] * 0.34 * k, 0, p[2] * 0.2 * k]; } };
/** The hem in a soft wave, never a lampshade edge. */
const WAVE = { by: 'wave', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 176) / 20), th = Math.atan2(p[2], p[0]); return [0, k * 2 * Math.sin(th * 2.6 + 0.4), 0]; } };
const GROUND = 199;

/** The crown: the fruit's own calyx, big: a short neck that widens into the scarf, then six thick pointed leaves curling outward
 *  like a star round a yellow tuft. `shut`: the leaves gathered together into one point, like a finger. */
const K = 1.3;
/** The crown drawn at one tilt `a` (degrees on screen, negative = to her right on screen = left): the neck bends half as far as the
 *  leaves, which open like a star when upright and gather into one point, like a finger, once it leans (|a| >= 30). */
function crownArt(a: number): string {
  const shut = Math.abs(a) >= 30, r = (deg: number) => (deg * Math.PI) / 180;
  const rotAbout = (x: number, y: number, cx: number, cy: number, deg: number): [number, number] => { const c = Math.cos(r(deg)), s = Math.sin(r(deg)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  const N0: [number, number] = [0, -2], nb = a * 0.6; // the neck bends about its middle
  const nk = (x: number, y: number) => rotAbout(x, y, N0[0], N0[1], nb * ss((-y - 2) / 18));
  const rim = nk(0, -20);
  const lf = (x: number, y: number) => { const [u, v] = rotAbout(x, y, 0, 0, nb + (a - nb) * ss(-y / 44)); return [rim[0] + u, rim[1] + v] as [number, number]; };
  const P = (q: [number, number]) => `${(q[0] * K).toFixed(1)},${(q[1] * K).toFixed(1)}`;
  const neck = `M${P(nk(-32, 12))}C${P(nk(-20, 8))} ${P(nk(-16, 0))} ${P(nk(-15, -10))}L${P(nk(-17, -20))}L${P(nk(17, -20))}L${P(nk(15, -10))}C${P(nk(16, 0))} ${P(nk(20, 8))} ${P(nk(32, 12))}C${P(nk(12, 17))} ${P(nk(-12, 17))} ${P(nk(-32, 12))}Z`;
  const MATTE: Tone = { ...CROWN, hi: CROWN.c };
  const sep = (x0: number, d: number, L: number, w: number, curl: number) => {
    const ux = Math.sin(r(d)), uy = -Math.cos(r(d)), nx = -uy, ny = ux, x = x0, y = 0, tx = x + ux * L + nx * curl, ty = y + uy * L + ny * curl;
    const q = (X: number, Y: number) => P(lf(X, Y));
    return `M${q(x + nx * w, y + ny * w)}C${q(x + ux * L * 0.5 + nx * w * 1.2, y + uy * L * 0.5 + ny * w * 1.2)} ${q(tx + nx * w * 0.6 - ux * 5, ty + ny * w * 0.6 - uy * 5)} ${q(tx, ty)}C${q(tx - nx * w * 0.3 - ux * 9, ty - ny * w * 0.3 - uy * 9)} ${q(x + ux * L * 0.5 - nx * w * 0.8, y + uy * L * 0.5 - ny * w * 0.8)} ${q(x - nx * w, y - ny * w)}Z`;
  };
  if (shut) {
    const q = (X: number, Y: number) => P(lf(X, Y));
    const finger = `M${q(-17, 0)}C${q(-17, -24)} ${q(-8, -52)} ${q(1, -68)}C${q(7, -52)} ${q(17, -24)} ${q(17, 0)}Z`;
    const seams = `<path d="M${q(-5, -2)}Q${q(-3, -32)} ${q(0, -58)}M${q(6, -2)}Q${q(5, -30)} ${q(2, -52)}" stroke="${CROWN.sh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return mass([neck, finger], MATTE, { dx: 3, dy: 3 }) + seams;
  }
  const back = [sep(0, 0, 30, 10, 0)], front = [sep(-14, -60, 30, 11, -8), sep(-6, -24, 35, 11, -5), sep(6, 24, 35, 11, 5), sep(14, 60, 30, 11, 8)];
  const h = lf(0, -1), hollow = `<ellipse cx="${(h[0] * K).toFixed(1)}" cy="${(h[1] * K).toFixed(1)}" rx="${(15 * K).toFixed(1)}" ry="${(4.5 * K).toFixed(1)}" transform="rotate(${a.toFixed(1)} ${(h[0] * K).toFixed(1)} ${(h[1] * K).toFixed(1)})" fill="#5C0A1E"/>`;
  const tuft = Array.from({ length: 11 }, (_, i) => { const x = -12 + i * 2.4, c = lf(x, -2 - (i % 2) * 1.6 - Math.cos(x / 8) * 1.2); return `<circle cx="${(c[0] * K).toFixed(1)}" cy="${(c[1] * K).toFixed(1)}" r="2.2" fill="${i % 3 ? '#FFD36A' : '#E8A93A'}"/>`; }).join('');
  return mass(back, { ...MATTE, c: '#7A0E26' }, { dx: 0, dy: 0 }) + mass([neck], MATTE, { dx: 3, dy: 3 }) + hollow + tuft + mass(front, MATTE, { dx: 3, dy: 3 });
}
/** The tilts drawn: every 15 degrees from -120 (pointing down at the floor on her left) to +60. */
const CROWN_STEPS = Array.from({ length: 15 }, (_, i) => -150 + i * 15);
/** One seed: a ruby drop with a highlight. */
const seedSvg = (x: number, y: number, r: number, a = 0) => `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,${-r * 1.25}C${r * 0.9},${-r * 0.6} ${r},${r * 0.5} 0,${r}C${-r},${r * 0.5} ${-r * 0.9},${-r * 0.6} 0,${-r * 1.25}Z" fill="${SEED}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.35}" rx="${r * 0.26}" ry="${r * 0.4}" fill="${SEEDHI}"/></g>`;
/** The lost seed on the floor, shining. */
const LOST: [number, number] = [-168, GROUND - 8];
const lostArt = () => `<g><circle cx="${LOST[0]}" cy="${LOST[1]}" r="22" fill="#FFF3C0" opacity=".35"/><circle cx="${LOST[0]}" cy="${LOST[1]}" r="13" fill="#FFF3C0" opacity=".45"/>${seedSvg(LOST[0], LOST[1], 7, 30)}<path d="M${LOST[0] + 5},${LOST[1] - 14}l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4z" fill="#FFFFFF"/></g>`;

const OPEN = 0, LOOP = 6;
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** 1: tilted, leaning away to her left, one hand pressing the crown straight (polite), the other out for balance.
 *  3: stretched, up on her toes, pulled up by the crown that springs up, one hand still holding it, the other trailing low. */
const RAW: Raw[] = [
  { body: { px: 18, py: 4, roll: 16, bend: 8, bend2: 6, hr: -8, hy: 4, tall: 0.98, x0: -22, x1: 22, heel1: 30 }, hands: [{ at: [-24, -8], on: 'world', z: 10 }, { at: [128, 100], on: 'world', z: -6 }] },
  { body: { px: -6, py: -36, roll: -6, bend: -6, bend2: -4, hr: -16, hy: -4, tall: 1.1, x0: -14, x1: 16, y0: -16, y1: -16, heel0: 60, heel1: 60 }, hands: [{ at: [-156, -36], on: 'world', z: 6 }, { at: [156, -26], on: 'world', z: -8 }] },
];
export const PG_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const P = PG_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(0.001, 0.01, 'rest'), at(0.6, 0.5, P[0]), at(3.0, 0.4, P[1]), at(5.4, 0.5, 'rest')];
/** Where the crown points, degrees from straight up (positive: to her right, our left): 1 tipped to the seed though she presses; 3 straight up. */
const TIPS: [number, number][] = [[0, 0], [0.6, 0], [1.1, -135], [3.0, -135], [3.3, 0], [5.4, 0], [5.9, 0]];
const tipAt = (t: number) => { for (let i = 1; i < TIPS.length; i++) if (t < TIPS[i][0]) { const [a, x] = TIPS[i - 1], [b, y] = TIPS[i]; return x + (y - x) * ss((t - a) / (b - a)); } return 0; };
const TOP: [number, number, number] = [-6, -62, 0];

export const pomegranate3: Costume = {
  own: () => ({ crownN: { on: 'world', at: [0, 0, 0] }, lost: { on: 'world', at: [0, 0, 0] } }),
  id: 'pomegranate3', who: { body: 1, skin: 3, hair: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [-30, -20], high: 560 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#C8B88A', { toes: [[0, 15]] }));
    const B = turned(GOWN, v, 0.36);
    // (six soft segments down the fruit, a warm yellow blush on one side, fine freckles, the hem a soft rolled edge)
    const ribs = [-150, -90, -30, 30, 90, 150].map((th) => GOWN.line([[th, 64], [th + 3, 90], [th + 5, 130], [th + 4, 170], [th + 2, 192]], v)).join('');
    const blush = GOWN.decal(-40, 120, oval(0, 0, 46, 52, 28, -12), v), blush2 = GOWN.decal(-46, 112, oval(0, 0, 26, 30, 24, -12), v);
    const freckles = [[-60, 100], [-30, 92], [-50, 140], [-18, 126], [12, 110], [-70, 128], [30, 150], [-36, 160], [52, 120], [6, 170]].map(([th, y]) => GOWN.decal(th, y, oval(0, 0, 1.8, 1.4, 8), v)).join('');
    const hem = GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 193] as [number, number]), v);
    // (the pouch at her hip: half a pomegranate, open at the top, seeds in a row with one gap; its strap from the far shoulder)
    const PTH = 50, PY = 150, bowl = GOWN.decal(PTH, PY, [...Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (i / 16); return [-22 * Math.cos(a), 18 * Math.sin(a)] as [number, number]; })], v);
    const pith = GOWN.decal(PTH, PY - 1, oval(0, 0, 22, 4.5, 24), v), inside = GOWN.decal(PTH, PY - 1, oval(0, 0, 18, 3, 24), v);
    const row = [-14, -7, 7, 14].map((x) => GOWN.decal(PTH + x * 0.45, PY - 4, oval(0, 0, 3.6, 4.4, 10), v)).join('');
    const strap = GOWN.line([[-60, 62], [-20, 80], [20, 108], [PTH - 4, PY - 6]], v);
    const over = fill(blush, '#F09A5A', ' fill-opacity=".32"') + fill(blush2, '#F6B866', ' fill-opacity=".22"') + `<path d="${ribs}" fill="none" stroke="${RUBY.sh}" stroke-width="3.5" stroke-opacity=".55" stroke-linecap="round"/>` +
      fill(freckles, '#FFE2A0', ' fill-opacity=".75"') + `<path d="${hem}" fill="none" stroke="${RUBY.sh}" stroke-width="3" stroke-opacity=".5"/>` +
      `<path d="${strap}" fill="none" stroke="#6A3A1C" stroke-width="4" stroke-linecap="round"/>` + mass([bowl], { ...RUBY, c: '#C8203E', hi: '#F2B84A' }, { dx: 2, dy: 2 }) + fill(pith, PITH) + fill(inside, '#7A0C24') + fill(row, SEED);
    const gown = mass([GOWN.outline(v)], RUBY, { ...lit(B, 'cloth', RUBY, { k: 1 }), over, cast: [head] });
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
      ...CROWN_STEPS.map((deg, i) => ({ name: `crown${i}`, svg: crownArt(deg), on: 'crownN', placed: true, cell: 5, box: [-110, -110, 220, 150] as [number, number, number, number], when: { by: 'ca', is: i } })),
      // (the far hand again over the crown while it pushes the bent crown back: otherwise it is behind her hood)
      ...k.hand(far, { k: 1, tone }).map((h) => ({ ...h, name: `${h.name}F`, when: { by: 'hf', is: 1, and: h.when } })),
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
    const H = q.P.head;
        q.P.crownN = mat(Array.from(H).slice(0, 9), place(H, q.F.rests.head, TOP));
    q.P.lost = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    q.p.hf = tipAt(q.t) < -60 ? 1 : 0; q.p.ca = Math.max(0, Math.min(14, Math.round((tipAt(q.t) + 150) / 15))); q.p.wave = 1; q.p.drop = ss(-(q.C.py ?? 0) / 14); q.p.wide = 0;
  }, faces: {
    kind: { xp: 'happy', act: { mouth: 'smile' } },
    firm: { xp: 'think', act: { mouth: 'flat' } },
    wow: { xp: 'wow', act: { mouth: 'oh' } },
  }, mood: [[0, 'kind'], [3.2, 'wow'], [5.6, 'kind']], hands: [[[0, 'flat'], [3.0, 'open']], [[0, 'open']]] },
};
