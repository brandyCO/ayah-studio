// The Kashmiri outfit on bones, and its opening: snow; he shivers so hard his empty sleeves rattle and his cap chatters;
// he stops, remembers, draws the kangri up inside the pheran; its glow comes on under the hem and the snow round him melts;
// everything in him lets go in one long warm breath; one sly eye opens, and a hand pops out of the neck of the pheran with a
// cup of pink noon chai. He sips. Rhythm: fast-fast-fast, stop, slow melt, pop, sip, hold.
import { headAt } from '../common';
import { View, type P2 } from '../../costume3d';
import { kashmiri, type KashPose } from './kashmiri';
import { WORLD } from './index';
import { Chain, type ChainSpec } from '../../rig/chain';
import { acted, since, type Beat, type Scene } from '../../rig/act';
import { skin, type Moved, type Part, type Pic, type Weights } from '../../rig/mesh';
import type { Mat, V3 } from '../../rig/skeleton';
import type { Fig, Xp } from '../common';
import { bone, bump, carry, chainHold, inked, mix, rot, shiver, soft } from './rigKit';

const W = WORLD.kashmiri, POSE = W.pose as KashPose, VIEW = new View(W.deg, POSE.post);
const spine = (y: number): V3 => [VIEW.at([0, y, 0])[0], y, 0];
export interface Face { xp: Xp; gaze?: [number, number] }
/** His faces, in the order of the param `mood`: warm and content (the picture), frozen, remembering, sly, sipping. */
export const FACES: Face[] = [{ xp: 'relief' }, { xp: 'wow', gaze: [-0.2, -0.5] }, { xp: 'think', gaze: [0.3, 0.9] }, { xp: 'wink', gaze: [0.6, 0.2] }, { xp: 'peace' }];
export interface Drawing { parts: Part[]; bones: string[]; rests: V3[]; op: Record<string, string> }
let REST: Record<string, V3> = {}, SL: P2[][] = [], CHAIN: Record<string, { on: string; s: ChainSpec }> = {}, BONES: string[] = [];

export async function kashmiriDrawing(f: Fig): Promise<Drawing> {
  const R: Record<string, string> = {}, base = { ...POSE, steam: 1, rig: R };
  kashmiri(f, W.deg, base);
  const faces: string[] = [];
  for (const q of FACES) { const r: Record<string, string> = {}; kashmiri(f, W.deg, { ...POSE, xp: q.xp, head: { ...POSE.head, gaze: q.gaze ?? POSE.head?.gaze }, rig: r }); faces.push(r.head); }
  const h = headAt(f, VIEW, POSE), seat: V3 = [h.x, 56 + h.y, 0], cup = JSON.parse(R.__cup) as P2[];
  SL = [0, 1].map((i) => JSON.parse(R[`__sl${i}`]) as P2[]);
  REST = { floor: [8, 216, 0], pelvis: spine(146), waist: spine(126), chest: spine(100), neck: spine(66), head: seat, cap: [seat[0], seat[1] - 120, 0], glow: [4, 205, 0], fore: [cup[2][0], cup[2][1], 0], cup: [cup[0][0], cup[0][1], 0], puff: [8, 60, 0] };
  CHAIN = Object.fromEntries([0, 1].map((i) => [`sl${i}`, { on: 'chest', s: { pts: SL[i].map((p): V3 => [p[0], p[1], 0]), firm: [30, 17], keep: 0.62, most: 0.32, weight: 300 } }]));
  const links = Object.keys(CHAIN).flatMap((k) => CHAIN[k].s.pts.slice(0, -1).map((p, i): [string, V3] => [`${k}.${i}`, p]));
  for (const [k, p] of links) REST[k] = p;
  BONES = ['floor', 'pelvis', 'waist', 'chest', 'neck', 'head', 'cap', 'glow', 'fore', 'cup', 'puff', 'breath', ...links.map((l) => l[0])];
  const G = { c: 1, s: 0 }, flat = () => 0, pics = new Map<string, Pic | null>();
  // (his breath in the cold: three round puffs that leave his mouth and grow)
  REST.breath = [seat[0] + 34, seat[1] - 22, 0];
  const B0 = REST.breath, puffs = [[0, 0, 6], [9, -5, 8], [20, -3, 9.5]].map(([x, y, r]) => `<circle cx="${B0[0] + x}" cy="${B0[1] + y}" r="${r}" fill="#FFFFFF"/>`).join('');
  R.breath = `<g opacity=".9">${puffs}</g>`;
  for (const k of ['legs', 'warm', 'body', 'sleeve0', 'sleeve1', 'arm', 'cup', 'cap', 'steam', 'breath']) pics.set(k, await inked(R[k]));
  for (const [j, s] of faces.entries()) pics.set(`face${j}`, await inked(s));
  const make = (key: string, hold: (p: V3) => Weights, o: { cell?: number; when?: { by: string; is: number }; morph?: Parameters<typeof skin>[4]['morph'] } = {}): Part[] => { const p = pics.get(key); if (!p) return []; const c = o.cell ?? 14; return [skin(key, p, BONES, G, { cols: Math.max(2, Math.round(p.box[2] / c)), rows: Math.max(2, Math.round(p.box[3] / c)), deep: flat, hold, morph: o.morph, when: o.when })]; };
  const rigid = (b: string) => (): Weights => [[b, 1]];
  const trunk = (y: number): Weights => { const c = 1 - soft((y - 78) / 46), p = soft((y - 116) / 40); return [['chest', c * (1 - p)], ['waist', (1 - c) * (1 - p)], ['pelvis', p]]; };
  // (the kangri drawn up: the front of the pheran pushed round over it)
  const belly = { by: 'belly', d: (p: V3): V3 => { const g = Math.exp(-(((p[1] - 126) / 22) ** 2)); return [(p[0] - REST.pelvis[0]) * 0.07 * g, -2 * g, 0]; } };
  const armLen = Math.hypot(REST.cup[0] - REST.fore[0], REST.cup[1] - REST.fore[1]);
  const far = R.__far.split(',').filter(Boolean).map(Number), near = [0, 1].filter((i) => !far.includes(i));
  const sleeve = (i: number) => make(`sleeve${i}`, (p) => chainHold(`sl${i}`, SL[i], p, 'chest'), { cell: 7 });
  const parts: Part[] = [
    ...make('legs', (p) => { const k = soft((p[1] - 192) / 10); return [['pelvis', 1 - k], ['floor', k]]; }, { cell: 10 }), ...make('warm', rigid('glow'), { cell: 40 }),
    ...far.flatMap(sleeve), ...make('body', (p) => trunk(p[1]), { cell: 7, morph: [belly] }), ...near.flatMap(sleeve),
    ...make('arm', (p) => { const u = soft(Math.hypot(p[0] - REST.fore[0], p[1] - REST.fore[1]) / armLen * 1.2 - 0.15); return [['fore', 1 - u], ['cup', u]]; }, { cell: 6 }),
    ...faces.flatMap((_, j) => make(`face${j}`, rigid('head'), { cell: 30, when: { by: 'mood', is: j } })), ...make('cap', rigid('cap'), { cell: 30 }),
    ...make('cup', rigid('cup'), { cell: 30 }), ...make('steam', rigid('puff'), { cell: 30 }), ...make('breath', rigid('breath'), { cell: 30 }),
  ];
  return { parts, bones: BONES, rests: BONES.map((b) => REST[b]), op: { warm: 'glow', steam: 'puffOp', breath: 'brOp' } };
}

// ---------- the scene
type Ch = 'px' | 'py' | 'roll' | 'bend' | 'bend2' | 'tall' | 'hr' | 'hx' | 'hy' | 'cap' | 'capr' | 'glow' | 'belly' | 'shake' | 'arm' | 'cupx' | 'cupy' | 'sip' | 'puff';
const WARM: Record<Ch, number> = { px: 0, py: 0, roll: 0, bend: 0, bend2: 0, tall: 1, hr: 0, hx: 0, hy: 0, cap: 0, capr: 0, glow: 1, belly: 0, shake: 0, arm: 1, cupx: 0, cupy: 0, sip: 0, puff: 0 };
/** Frozen: hunched into the collar, the head sunk, nothing held, no glow. */
const COLD: Record<Ch, number> = { ...WARM, py: 4, roll: -2, bend: 3, bend2: 4, tall: 0.94, hr: -4, hy: 10, hx: -2, capr: -3, glow: 0, belly: -1, shake: 1, arm: 0 };
export const LENGTH = 9.6;
const T = { worse: 0.9, stop: 2.05, think: 2.4, pull: 2.62, on: 2.98, melt: 3.3, sly: 5.05, pop: 5.42, sip: 5.95, back: 6.8 };
const beats: Beat<Ch>[] = [
  { at: T.worse, in: 0.3, feel: 'soft', to: { tall: 0.92, hy: 12, bend2: 6, py: 6 } },
  // (he stops dead: the shiver gone in a frame or two, the head comes up)
  { at: T.stop, in: 0.1, feel: 'snap', to: { shake: 0, hy: 4, tall: 0.96, hr: 3 } },
  { at: T.think, in: 0.2, feel: 'soft', to: { hr: -5, hy: 6, bend: 5, bend2: 6, hx: 2 } },
  // (both arms drawn in round it: the front fills, he sinks over it, ready)
  { at: T.pull, in: 0.3, feel: 'soft', to: { belly: 0.5, py: 8, tall: 0.93, bend: 7 } },
  // (it lights: the glow snaps on under him, he comes up and back, warm)
  { at: T.on, in: 0.2, feel: 'pop', to: { glow: 1, belly: 0, py: -2, tall: 1.04, bend: -5, bend2: -4, hy: 0, hr: 6, capr: 2 } },
  { at: T.melt, in: 1.0, feel: 'drift', to: { tall: 0.985, py: 2, bend: -2, bend2: -2, hr: 2, hy: 3, capr: 0, roll: 2 } },
  { at: T.sly, in: 0.22, feel: 'soft', to: { hr: -3, hx: 3, roll: 0 } },
  // (the hand shoots out of his neck with the cup, the cap jumps)
  { at: T.pop, in: 0.2, feel: 'snap', to: { arm: 1, tall: 1.03, py: -2 } },
  { at: T.pop + 0.24, in: 0.25, feel: 'soft', to: { tall: 1, py: 0 } },
  { at: T.sip, in: 0.36, feel: 'soft', to: { cupx: -16, cupy: -44, sip: -16, hr: -9, hy: 3, hx: 2 } },
  { at: T.back, in: 0.42, feel: 'pop', to: { cupx: 0, cupy: 0, sip: 0, hr: 0, hy: 0, hx: 0 } },
];
const scene: Scene<Ch> = { loop: 1000, base: COLD, beats, lag: { bend2: 0.03, hr: 0.05, hy: 0.05, hx: 0.05, capr: 0.08, cupx: 0.03, sip: 0.06 } };
const MOOD: [number, number][] = [[0, 1], [T.stop + 0.02, 2], [T.on + 0.06, 0], [T.sly, 3], [T.sip + 0.1, 4], [T.back + 0.12, 0]];
const BLINK = [1.5, 4.4, 7.9];

export class KashmiriMover {
  private ch: Record<string, Chain> = {}; private was: Record<string, Mat> | null = null; now = 0; moved!: Moved; private lx = 0; private lv = 0; private a = 0; private va = 0; private links: Record<string, Mat> = {}; private brOp = 0;
  constructor() { for (const k in CHAIN) this.ch[k] = new Chain(CHAIN[k].s, REST[CHAIN[k].on]); }
  to(t: number) {
    if (!this.was || t < this.now) { this.was = null; this.a = 0; this.va = 0; this.now = t - 1.5; this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    this.now += dt; const t = Math.max(0, this.now), C = acted(scene, t), br = Math.sin((t / 3.1) * 2 * Math.PI);
    const sh = C.shake, q = shiver(t) * sh, q2 = shiver(t + 0.37) * sh;
    const P: Record<string, Mat> = {}, r0 = REST;
    const pel: V3 = [r0.pelvis[0] + C.px + q * 1.1, r0.pelvis[1] + C.py, 0];
    P.floor = bone(rot(0), r0.floor);
    P.pelvis = bone(rot(C.roll), pel);
    P.waist = bone(rot(C.roll + C.bend), carry(P.pelvis, r0.pelvis, r0.waist));
    const rc = C.roll + C.bend + C.bend2 + q2 * 0.8;
    P.chest = bone(rot(rc), carry(P.waist, r0.waist, r0.chest));
    P.neck = bone(rot(rc + C.hr * 0.3), carry(P.chest, r0.chest, r0.neck));
    const hd: V3 = carry(P.neck, r0.neck, r0.head), hrot = rc * 0.4 + C.hr + q * 2.2;
    P.head = bone(rot(hrot), [hd[0] + C.hx, hd[1] + C.hy - br * 0.6, 0]);
    // (the cap chatters on his head while he shivers, and jumps when the hand pops out)
    const hop = bump(t, T.pop, 0.34) * 9 + Math.abs(q2) * 2.4;
    const cp = carry(P.head, r0.head, r0.cap);
    P.cap = bone(rot(hrot + C.capr + q * 3), [cp[0], cp[1] - hop, 0]);
    P.glow = bone(rot(0, 0.6 + 0.4 * C.glow, 0.6 + 0.4 * C.glow), [r0.glow[0] + C.px * 0.5, r0.glow[1], 0]);
    // (the arm comes out of the neck and grows to its length; the cup goes where the scene sends it)
    const a = Math.max(0.001, C.arm), fo = carry(P.chest, r0.chest, r0.fore);
    P.fore = bone(rot(rc, a, a), fo);
    const cu = carry(P.fore, r0.fore, r0.cup);
    P.cup = bone(rot(rc + C.sip, a, a), [cu[0] + C.cupx * a, cu[1] + C.cupy * a, 0]);
    // (a puff of breath every so often while he is cold: out of his mouth, growing, drifting up and away, gone)
    const BR = [0.35, 1.05, 1.7], bi = BR.findIndex((b) => t >= b && t < b + 0.6), bu = bi < 0 ? 0 : (t - BR[bi]) / 0.6, mouth = carry(P.head, r0.head, r0.breath);
    P.breath = bone(rot(-8, 0.5 + bu * 0.9, 0.5 + bu * 0.9), [mouth[0] + bu * 16, mouth[1] - bu * 10, 0]); this.brOp = bi < 0 ? 0 : Math.sin(Math.PI * Math.min(1, bu * 1.3)) * 0.9;
    const pf = bump(t, T.melt, 1.3);
    P.puff = bone(rot(0, 0.7 + pf * 0.5, 0.6 + pf * 0.6), carry(P.chest, r0.chest, r0.puff));
    // ---- the empty sleeves hang from the shoulders and swing as they like
    // (each a pendulum pushed by how the shoulders move, a flutter at the mouth while he shivers; one bend down the sleeve)
    const sx = P.chest[9], v = (sx - this.lx) / dt, acc = this.was ? (v - this.lv) / dt : 0; this.lx = sx; this.lv = this.was ? v : 0; this.was = P;
    const w0 = 2 * Math.PI * 1.5, z = 0.22; this.va += (-w0 * w0 * this.a - 2 * z * w0 * this.va - acc * 0.012) * dt; this.a += this.va * dt; this.a = Math.max(-0.5, Math.min(0.5, this.a));
    for (const k of ['sl0', 'sl1']) {
      const pts = CHAIN[k].s.pts, side = k === 'sl0' ? -1 : 1; let at = carry(P.chest, r0.chest, pts[0]);
      for (let i = 0; i < pts.length - 1; i++) {
        const u = i / (pts.length - 2), ang = (rc * 0.8 + (this.a * 57.3) * u * (k === 'sl0' ? 1 : 0.85) + side * sh * (3 + 7 * u) * Math.sin(t * 2 * Math.PI * 11 + i * 0.9 + side) + 2.2 * Math.sin(t * 2.1 + i * 0.6 + side) * u) * (1);
        const m = bone(rot(ang), at); this.links[`${k}.${i}`] = m; at = carry(m, pts[i], pts[i + 1]);
      }
    }
    // (pressed down he widens over his feet, stretched he narrows)
    const tall = C.tall + br * 0.006, wide = 1 / Math.sqrt(tall), ox = pel[0];
    const put = (m: Mat): Mat => { const o = new Float64Array(12); for (let j = 0; j < 9; j++) o[j] = m[j] * (j < 3 ? wide : j < 6 ? tall : 1); o[9] = ox + (m[9] - ox) * wide; o[10] = 216 + (m[10] - 216) * tall; o[11] = m[11]; return o; };
    const bones = BONES.map((b) => { if (b === 'floor' || b === 'glow' || b === 'breath') return P[b]; if (P[b]) return put(P[b]); return put(this.links[b]); });
    let mood = since(MOOD, t); const blink = BLINK.some((b) => Math.abs(t - b) < 0.07);
    if (blink && (mood === 0 || mood === 3)) mood = mood === 3 ? 4 : 0; else if (blink && mood !== 4) mood = 4;
    this.moved = { bones, lines: {}, p: { mood, belly: C.belly, glow: C.glow, puffOp: pf * 0.9, brOp: this.brOp } };
  }
}

/** The snow round him, drawn into a 2D context in figure units (`k` pixels a unit, the figure's origin at `x0`, `y0`): flakes
 *  falling, and once the kangri is lit, those near him turn to drops and are gone. */
export function snow(g: CanvasRenderingContext2D, t: number, k: number, x0: number, y0: number, w: number, h: number) {
  const warm = soft((t - T.on) / 0.5), N = 70;
  for (let i = 0; i < N; i++) {
    const r = (s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
    const sp = 28 + r(1) * 26, X = (r(2) * w - x0) / k + Math.sin(t * (0.8 + r(3)) + i) * 10, Y = ((r(4) * h + t * sp * k) % (h + 40)) / k - y0 / k - 20, rad = 2.2 + r(5) * 3.2;
    const near = Math.hypot((X - 4) / 160, (Y - 120) / 190) < 1;
    const a = near ? 1 - warm : 1;
    if (a > 0.02) { g.globalAlpha = a * (0.65 + r(6) * 0.35); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x0 + X * k, y0 + Y * k, rad * k, 0, 7); g.fill(); }
    if (near && warm > 0 && warm < 1) { g.globalAlpha = (1 - warm) * 0.8; g.fillStyle = '#8FC6E8'; g.beginPath(); g.ellipse(x0 + X * k, y0 + (Y + warm * 14) * k, rad * 0.55 * k, rad * 0.9 * k, 0, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}
/** How warm the light round him is (for the background), 0..1. */
export const warmAt = (t: number) => soft((t - T.on) / 0.4);
export { mix };
