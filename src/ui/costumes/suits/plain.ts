// The plain man, no costume: the proof that the body under every costume moves like a real one (kit/body3.ts; owner
// 2026-12-25: "Bones wrists and knees and foot human mechanics"). He walks in, stops, waves with his other hand on his hip,
// springs up with a thumb for you and settles again.
import type { Costume, Play, Pose } from '../kit/build';
import { HEAD } from '../kit/build';
import { Body3, hopTimes, put, stroll, type Hop, type Plan, type Put } from '../kit/body3';
import { Clay, SKINS, arm, leg, type Paint } from '../kit/bodyArt';
import { bareDeep, bareFace } from '../kit/parts';
import { mix, soft, type SuitPose, type Stance } from '../kit/frame';

const PAINT: Paint = { skin: SKINS[2], shirt: { c: '#2FA594', shade: '#1D7F7C', hi: '#5CC7B0', ink: '#0E4A50' }, cloth: { c: '#46598C', shade: '#33416F', hi: '#6579AE', ink: '#1C2447' }, shoe: { c: '#FFF7EA', shade: '#E3CDB8', hi: '#FFFFFF', ink: '#6A4A3C' }, sole: { c: '#E8874A', shade: '#C4633A', hi: '#F7A66C', ink: '#6A2F1F' }, trim: { c: '#FFF0CF', shade: '#E8C99B', hi: '#FFFBEF', ink: '#7A4A33' }, crease: { c: '#26315A', shade: '#26315A', hi: '#26315A', ink: '#26315A' }, under: { c: '#C4633A', shade: '#C4633A', hi: '#C4633A', ink: '#6A2F1F' } };
const STANCE: Stance<SuitPose> = { deg: -14, pose: { still: true, xp: 'happy', arms: [{ s: [-35, 84, 0], e: [-46, 124, 0], h: [-48, 162, 8] }, { s: [35, 84, 0], e: [46, 124, 0], h: [48, 162, 8] }], legs: [[[-18, 138, 0], [-19, 168, 4], [-20, 199, 0]], [[18, 138, 0], [19, 168, 4], [20, 199, 0]]], head: { turn: 0, tilt: 0, y: 0, gaze: [0.2, 0] } } };

/** His walk in, then what goes round: he waves, springs up, gives a thumb, settles. */
const OPEN = 2.85, LOOP = 7.4, HI = OPEN + 0.35, GO = OPEN + 2.75, UP = OPEN + 6.1;
const FEET: Plan['feet'] = [[-22, 0, -34], [24, 4, 14]], WALK = stroll({ at: 0.05, each: 0.42, stride: 52, way: -80, steps: 6, end: FEET, face: -60 });
const HOP: Hop = { at: GO, down: 0.32, deep: 38, air: 0.35, high: 33, tuck: 0.8, land: 25, first: 0 };
const { off: OFF, on: LAND } = hopTimes(HOP);
/** What his feet do with each change: he steps out as his arm goes up (his weight goes over the other foot, whose knee gives), comes
 * down from the jump with one foot in front of the other, stands on it with the other heel up, and steps back home. */
const PLAN: Plan = { feet: WALK.feet, hops: [HOP], open: OPEN, loop: LOOP, tips: [{ i: 1, from: LAND + 0.12, to: UP - 0.3, by: 34 }],
  steps: [...WALK.steps, { i: 0, up: HI + 0.06, down: HI + 0.33, x: -40, z: 8, yaw: -46, high: 9, roll: -14 }, { i: 0, up: OFF, down: LAND, x: -24, z: 11, yaw: -30, high: 0, roll: 0, push: 0 }, { i: 1, up: OFF, down: LAND, x: 30, z: -8, yaw: 26, high: 0, roll: 0, push: 0 },
    { i: 1, up: UP - 0.02, down: UP + 0.26, x: FEET[1][0], z: FEET[1][1], yaw: FEET[1][2], high: 6, roll: -8 }, { i: 0, up: UP + 0.3, down: UP + 0.56, x: FEET[0][0], z: FEET[0][1], yaw: FEET[0][2], high: 7, roll: -8 }] };
const base = Body3.base({ face: -14 }), R = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
const HIP: Put = { at: [46, -12, 4], on: 'hips', elbow: [1, 0, -0.5], palm: [0.1, 0.5, -1], fingers: [-0.9, 0.35, 0.15], grip: 'fist' }, HI_AT = { px: 13, py: 1, list: 13, side: -5, turn: -12, tip: 3, lean: -4, kn0: -10 }, HI_IN = { ...HI_AT, px: 9, py: 3, list: 9, side: 1, turn: -5 };
const wave = (x: number, y: number, tilt: number): Put => ({ at: [x, y, 14], elbow: [-0.6, 0.8, -0.2], palm: [0.1, 0, 1], fingers: [tilt, -1, 0.1], grip: 'open', up: 9 });
const REST = R({ px: 7, list: 7, side: -7, turn: -5, tip: 2, lean: -3 }, { at: [-55, 38, 10], elbow: [-0.7, 0, -1], palm: [0.8, 0, -0.6], fingers: [-0.1, 1, 0.3], grip: 'ease' }, { at: [53, 42, 0], elbow: [0.7, 0, -1], palm: [-0.8, 0, -0.6], fingers: [0.1, 1, 0.2], grip: 'half' });
const TH_AT = { px: -13, py: 1, list: -14, side: 12, lean: 5, turn: 16, kn1: 8 };
export const POSES: Record<string, Pose> = {
  rest: REST,
  wave: R(HI_AT, wave(-94, -46, -0.55), HIP), in: R(HI_IN, wave(-79, -66, 0.12)),
  crouch: R({ px: -7, face: -26, list: 0, side: 0, lean: 38, tip: 21, turn: -8 }, { at: [-60, 18, -30], elbow: [-0.6, 0, -1], palm: [0.9, 0, 0], fingers: [0, 1, -0.4], grip: 'half' }, { at: [48, 24, -34], elbow: [0.6, 0, -1], palm: [-0.9, 0, 0], fingers: [0, 1, -0.4], grip: 'half' }),
  // (three moments in the air, so nothing stands still up there: thrown up, wide open, carried up as he falls)
  fly: R({ px: -7, list: -2, side: -5, lean: -10, tip: -5, turn: 8 }, { at: [-68, -52, 20], elbow: [-0.6, 1, -0.3], palm: [0.7, 0.2, 0.6], fingers: [-0.3, -1, 0.2], grip: 'half' }, { at: [72, -30, 12], elbow: [0.7, 1, -0.5], palm: [-0.4, 0.6, 0.4], fingers: [0.5, -0.8, 0.3], grip: 'half' }),
  top: R({ px: -4, list: 5, side: 3, lean: 6, tip: 8, turn: -4 }, { at: [-92, -22, 14], elbow: [-0.3, 1, -0.4], palm: [0.3, 0.6, 0.7], fingers: [-1, -0.35, 0.2], grip: 'soft' }, { at: [91, -10, 10], elbow: [0.3, 1, -0.4], palm: [-0.3, 0.7, 0.6], fingers: [1, -0.2, 0.2], grip: 'soft' }),
  fall: R({ px: -4, list: -4, side: 2, lean: 2, tip: 3, turn: 6 }, { at: [-78, -44, 22], elbow: [-0.6, 1, -0.3], palm: [0.6, 0.4, 0.6], fingers: [-0.5, -0.9, 0.3], grip: 'half' }, { at: [84, -36, 0], elbow: [0.6, 1, -0.4], palm: [-0.2, 0.9, 0.3], fingers: [0.8, -0.6, 0.2], grip: 'half' }),
  thumb: R(TH_AT, { at: [-76, 8, 34], elbow: [-0.6, 1, -0.4], palm: [0.9, 0.1, 0.1], fingers: [0.35, -0.2, 0.9], grip: 'thumb' }, { at: [66, 32, -16], elbow: [0.7, 0.2, -1], palm: [-0.8, 0.2, -0.5], fingers: [0.45, 1, -0.15], grip: 'fist' }),
};
const body = new Body3(PLAN, undefined, (t) => (t < OPEN ? WALK.hips(t).go : 0));
const BEATS: Play['beats'] = [
  // (he sees us before he has stopped: his head comes round first)
  { at: -2, in: 0.1, feel: 'soft', to: { hy: -30 } }, { at: WALK.done - 0.75, in: 0.36, feel: 'soft', to: { hy: 0 } },
  // (first his weight goes over the foot that stays, then the other one is free to step out)
  { at: HI - 0.16, in: 0.22, feel: 'soft', to: { px: 18, py: 4, list: 3, side: 2, hr: 2 } },
  { at: HI, in: 0.34, feel: 'soft', to: { ...POSES.wave, hr: -7, hy: 4 } },
  ...[0, 1, 2].flatMap((k) => [{ at: HI + 0.42 + k * 0.42, in: 0.2, feel: 'soft' as const, to: { ...POSES.in, hr: -2 } }, { at: HI + 0.63 + k * 0.42, in: 0.2, feel: 'soft' as const, to: { ...R(HI_AT, wave(-96, -43, -0.6)), hr: -9 } }]),
  { at: GO - 0.18, in: 0.4, feel: 'soft', to: { ...POSES.crouch, hr: 3, hy: -4, hp: 15 } },
  { at: HOP.at + HOP.down - 0.03, in: 0.17, feel: 'soft', to: { ...POSES.fly, hp: 8, hr: 6 } },
  { at: OFF - 0.03, in: 0.16, feel: 'soft', to: { ...POSES.top, hp: -9, hr: -6 } },
  { at: LAND - 0.17, in: 0.14, feel: 'soft', to: { ...POSES.fall, hp: -6, hr: 0 } },
  { at: LAND - 0.02, in: 0.26, feel: 'pop', to: { ...POSES.thumb, hr: 8, hp: 6, hy: 5 } },
  // (a small push with it, from the hips: "you!")
  { at: LAND + 0.86, in: 0.16, feel: 'soft', to: { py: 7, lean: 1, hr: 3, hp: -3 } }, { at: LAND + 1.03, in: 0.2, feel: 'pop', to: { ...R({ ...TH_AT, py: -1, lean: 11, turn: 22 }, { at: [-80, 0, 44], elbow: [-0.6, 1, -0.4], palm: [0.9, 0.1, 0.1], fingers: [0.35, -0.2, 0.9], grip: 'thumb' }), hr: 9, hp: 5 } },
  { at: UP - 0.06, in: 0.56, feel: 'soft', to: 'rest' },
];
export const plain: Costume = {
  id: 'plain', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [-32, 0], swaps: [-16], solid: true, real: body, own: Body3.own,
  body(f, F, k) {
    const c = new Clay(F, PAINT), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint();
    const hips = c.lump('hips', [c.hull('cloth', c.egg('hips', [0, -7, 0], [32, 11, 18]), c.egg('hips', [-16, 4, 0], [17, 13, 19], h0), c.egg('hips', [16, 4, 0], [17, 13, 19], h1))], { a: 0.14 });
    const ribs = c.egg('ribs', [0, -2, 0], [37, 25, 27]), belly = c.egg('belly', [0, 0, 1.5], [33, 18, 26]), hem = c.egg('hem', [0, -1, 0], [34.5, 7, 27]), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.4, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    const shirt = c.lump('shirt', [c.hull('shirt', belly, hem), c.hull('shirt', ribs, belly), c.hull('shirt', ribs, sh[0], throat), c.hull('shirt', ribs, sh[1], throat), { ...c.hull('trim', c.egg('ribs', [0, -19.6, 1.5], [15.5, 7, 14.5])), mark: { out: [0, 0, 1] as [number, number, number] } }], { a: 0.15, z: 0, n: 44 });
    leg(c, 0, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', fold: 'crease', tab: 'sole', hips, at: h0 }); leg(c, 1, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', fold: 'crease', tab: 'sole', hips, at: h1 });
    c.lump('neck', [c.hull('skin', c.egg('ribs', [0, -20, 1], [13, 5, 12]), c.ball('ribs', [0, -32, 1], 12))], { z: 4 });
    c.lumps[hips].z = -40; const a0 = arm(c, 0, { skin: 'skin', sleeve: 'shirt', cuff: 'trim', body: shirt, at: s0 }), a1 = arm(c, 1, { skin: 'skin', sleeve: 'shirt', cuff: 'trim', body: shirt, at: s1 });
    const ofArm = new Set(c.names.flatMap((n, i) => (/^(sleeve|cuff|upper|fore|palm|finger|thumb|handline)/.test(n) ? [i] : []))), low = new Set(c.names.flatMap((n, i) => (/^(thigh|shin|ankle|foot|sole)/.test(n) ? [i] : []))); for (const i of low) c.lumps[i].z = (c.lumps[i].z ?? 0) - 40; void a0; void a1;
    const ribsAt = F.bones.indexOf('ribs'), NEAR = 21;
    return [...k.floor({ rx: 62, op: 0.1 }), c.form('body', { bone: ribsAt, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { bone: ribsAt, from: NEAR, only: (l) => ofArm.has(l) })];
  },
  head: (f, v) => [{ name: 'face', svg: (q) => bareFace(f, v, q), deep: bareDeep(v), on: 'head', cell: 9 }],
  play: {
    open: OPEN, loop: LOOP, base: { ...base, ...REST }, beats: BEATS, breaths: 3,
    // (each joint a little after the one above it: 1 to 2 drawings, as measured on the official clips)
    lag: { px: 0, py: 0, list: 0, tip: 0, lean: 0.02, side: 0.03, turn: 0.03, ...Object.fromEntries([0, 1].flatMap((i) => [['sg', 0.03], ['ax', 0.04], ['ay', 0.04], ['az', 0.04], ['el', 0.075], ['fr', 0.1], ['wf', 0.11], ['wd', 0.11], ['k#1', 0.13], ['k#2', 0.14], ['k#3', 0.15], ['k#4', 0.16], ['sp', 0.14], ['to', 0.14], ['tp', 0.14], ['tk', 0.15]].map(([k, v]) => [(k as string).includes('#') ? (k as string).replace('#', `${i}`) : `${k}${i}`, v as number]))) },
    faces: { warm: { xp: 'happy', gaze: [0.1, 0] }, off: { xp: 'happy', gaze: [-0.5, 0] }, glad: { xp: 'laugh', gaze: [0, 0] }, set: { xp: 'happy', gaze: [0, 0.3] } }, mood: [[0, 'off'], [WALK.done - 0.8, 'warm'], [HI + 0.1, 'glad'], [GO, 'set'], [LAND - 0.24, 'glad'], [LAND + 0.5, 'warm'], [UP + 0.2, 'warm']],
    play({ t, C }) { if (t < OPEN) { const h = WALK.hips(t), k = soft((t - WALK.done) / 0.4); C.px = mix(h.x, C.px, k); C.pz = h.z; C.py += h.py; C.face += h.face; C.lean += 5 * h.go; C.tip += 3 * h.go; } },
    own: (n) => body.step(n),
  },
  poses: POSES, film: { bg: 'FBE3A6', at: [0, 66], high: 380 },
};
