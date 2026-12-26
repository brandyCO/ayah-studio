// The plain man, no costume: the proof that the body under every costume moves like a real one (kit/body3.ts; owner
// 2026-12-25: "Bones wrists and knees and foot human mechanics"). He walks in, stops, waves with his other hand on his hip,
// springs up with a thumb for you and settles again.
import type { Costume, Play, Pose } from '../kit/build';
import { HEAD } from '../kit/build';
import { Body3, hopTimes, put, stroll, type Hop, type Plan, type Put } from '../kit/body3';
import { Clay, SKINS, arm, fine, leg, type Paint, shirtFolds } from '../kit/bodyArt';
import { nodDeep, bareFace } from '../kit/parts';
import { mix, soft, type SuitPose, type Stance } from '../kit/frame';

const PAINT: Paint = { skin: SKINS[2], fine: fine(SKINS[2], '#B9604F'), inside: { c: '#0E4A50', shade: '#0E4A50', hi: '#0E4A50', ink: '#0E4A50' }, shirt: { c: '#2FA594', shade: '#1D7F7C', hi: '#5CC7B0', ink: '#0E4A50' }, cloth: { c: '#46598C', shade: '#33416F', hi: '#6579AE', ink: '#1C2447' }, shoe: { c: '#FFF7EA', shade: '#E3CDB8', hi: '#FFFFFF', ink: '#6A4A3C' }, sole: { c: '#E8874A', shade: '#C4633A', hi: '#F7A66C', ink: '#6A2F1F' }, trim: { c: '#FFF0CF', shade: '#E8C99B', hi: '#FFFBEF', ink: '#7A4A33' }, fold: { c: '#17686A', shade: '#17686A', hi: '#17686A', ink: '#17686A' }, crease: { c: '#26315A', shade: '#26315A', hi: '#26315A', ink: '#26315A' }, under: { c: '#C4633A', shade: '#C4633A', hi: '#C4633A', ink: '#6A2F1F' } };
const STANCE: Stance<SuitPose> = { deg: -14, pose: { still: true, xp: 'happy', arms: [{ s: [-35, 84, 0], e: [-46, 124, 0], h: [-48, 162, 8] }, { s: [35, 84, 0], e: [46, 124, 0], h: [48, 162, 8] }], legs: [[[-18, 138, 0], [-19, 168, 4], [-20, 199, 0]], [[18, 138, 0], [19, 168, 4], [20, 199, 0]]], head: { turn: 0, tilt: 0, y: 0, gaze: [0.2, 0] } } };

/** His walk in, then what goes round: he waves, gathers himself, springs up, gives a thumb and nods with it, settles again. */
const OPEN = 2.85, LOOP = 6.25, HI = OPEN + 0.35, GO = OPEN + 2.17, UP = OPEN + 4.85;
/** He stands on his right leg, the other one only rests: in front of it, turned out, its knee loose. */
const FEET: Plan['feet'] = [[-14, -4, -22], [28, 8, 34]], WALK = stroll({ at: 0.05, each: 0.42, stride: 58, way: -80, steps: 6, end: FEET, face: -60 });
const HOP: Hop = { at: GO, down: 0.34, deep: 39, air: 0.38, high: 39, tuck: 0.8, land: 27, first: 0 };
const { off: OFF, on: LAND } = hopTimes(HOP);
/** What his feet do with each change: his weight goes over to the other leg and the free one steps out as his arm goes up; he draws
 * both feet under him before he goes down; he comes down with one foot before the other, that one's heel up; it goes home last. */
const PLAN: Plan = { feet: WALK.feet, hops: [HOP], open: OPEN, loop: LOOP, tips: [{ i: 1, from: LAND + 0.12, to: UP - 0.2, by: 34 }],
  steps: [...WALK.steps, { i: 0, up: HI + 0.06, down: HI + 0.33, x: -38, z: 8, yaw: -46, high: 9, roll: -14 }, { i: 0, up: GO - 0.38, down: GO - 0.13, x: -22, z: -14, yaw: -52, high: 6, roll: -12 }, { i: 1, up: GO - 0.11, down: GO + 0.04, x: 21, z: 10, yaw: -16, high: 3, roll: -8, push: 0.08 },
    { i: 0, up: OFF, down: LAND, x: FEET[0][0], z: FEET[0][1], yaw: FEET[0][2], high: 0, roll: 0, push: 0 }, { i: 1, up: OFF, down: LAND, x: 34, z: -6, yaw: 30, high: 0, roll: 0, push: 0 }, { i: 1, up: UP + 0.04, down: UP + 0.32, x: FEET[1][0], z: FEET[1][1], yaw: FEET[1][2], high: 6, roll: -8 }] };
const base = Body3.base({ face: -14 }), R = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
// (the hip over the leg that carries him goes up and out, the other one drops; the shoulders lean back over the first)
const HIP: Put = { at: [46, -26, 7], on: 'hips', elbow: [1, 0, -0.55], palm: [0.1, 0.55, -1], fingers: [-0.86, 0.5, 0.2], grip: 'fist' }, HI_AT = { px: 19, py: 2, list: -13, side: 11, turn: -10, tip: 4, lean: -7, kn0: -10 }, HI_IN = { ...HI_AT, px: 13, py: 6, list: -9, side: 15, turn: -2 };
/** ... and then over to the other foot, in to us, his head to the other side: the same hello, nearer. */
const HI_TO = { px: -9, py: 7, list: 9, side: -3, turn: 10, tip: 8, lean: 9, kn0: 6, kn1: -4 }, HI_US = { ...HI_TO, px: -12, py: 4, list: 11, side: -7, turn: 4 };
const wave = (x: number, y: number, tilt: number): Put => ({ at: [x, y, 16], elbow: [-0.6, 1, -0.1], palm: [0.1, 0, 1], fingers: [tilt, -1, 0.1], grip: 'open', up: 3 });
const REST = R({ px: -9, py: 1, list: 9, side: -8, turn: 6, tip: 3, lean: -4 }, { at: [-50, 38, 12], elbow: [-0.7, 0, -1], palm: [0.5, 0.1, -1], fingers: [-0.12, 1, 0.12], grip: 'ease' }, HIP);
const TH_AT = { px: -13, py: 1, list: 13, side: -9, lean: 5, turn: 14, kn1: 8 }, THUMB: Put = { at: [-84, -8, 20], elbow: [-0.1, 1, -0.45], palm: [0.25, 0.1, 1], fingers: [-1, -0.25, 0.25], grip: 'thumb', up: 3 };
export const POSES: Record<string, Pose> = {
  rest: REST,
  wave: R(HI_AT, wave(-90, -34, -0.4), { ...HIP, at: [44, -8, 8], elbow: [1, 0.9, -0.5] }), in: R(HI_IN, wave(-78, -44, 0.3)),
  near: R(HI_TO, wave(-80, -42, 0.3), { ...HIP, at: [46, -12, 8], elbow: [1, 0.7, -0.5] }), out: R(HI_US, wave(-94, -28, -0.55)),
  back: R({ px: 12, py: 5, list: -3, side: 1, turn: 4, tip: 4, lean: 4 }, wave(-82, -38, 0.2), { ...HIP, at: [46, -10, 8], elbow: [1, 0.8, -0.5] }),
  // (sat back over his heels, folded over his knees, both arms far behind him)
  crouch: R({ px: 9, pz: -11, face: -42, list: 0, side: 0, lean: 49, tip: 12, turn: 0 }, { at: [-54, 14, -44], elbow: [-0.5, -0.3, -1], palm: [0.9, 0, 0.2], fingers: [-0.1, 0.8, -0.8], grip: 'half' }, { at: [54, 14, -44], elbow: [0.5, -0.3, -1], palm: [-0.9, 0, 0.2], fingers: [0.1, 0.8, -0.8], grip: 'half' }),
  // (three moments in the air, so nothing stands still up there: thrown up, wide open, carried up as he falls)
  fly: R({ px: -5, pz: 0, face: -20, list: -2, side: -5, lean: -10, tip: -5, turn: 12 }, { at: [-82, -38, 20], elbow: [-0.7, 1, -0.3], palm: [0.7, 0.2, 0.6], fingers: [-0.3, -1, 0.2], grip: 'half' }, { at: [76, 4, -10], elbow: [0.8, 0.3, -0.9], palm: [-0.7, 0.3, -0.5], fingers: [0.7, 0.7, -0.1], grip: 'half' }),
  top: R({ px: -4, face: -14, list: 8, side: 6, lean: 3, tip: 8, turn: 6 }, { at: [-90, -40, 16], elbow: [-0.7, 1, -0.2], palm: [0.5, 0, 0.8], fingers: [-0.25, -1, 0.1], grip: 'fist', up: 3 }, { at: [90, 6, -8], elbow: [0.5, 0.8, -0.6], palm: [-0.2, 0.9, -0.2], fingers: [1, 0.25, 0], grip: 'soft' }),
  fall: R({ px: -4, list: -4, side: 2, lean: 2, tip: 3, turn: 6 }, { at: [-88, -34, 20], elbow: [-0.7, 1, -0.3], palm: [0.5, 0.2, 0.8], fingers: [-0.6, -0.9, 0.2], grip: 'fist', up: 3 }, { at: [88, -22, 0], elbow: [0.6, 1, -0.4], palm: [-0.2, 0.9, 0.3], fingers: [0.8, -0.6, 0.2], grip: 'half' }),
  thumb: R(TH_AT, THUMB, { at: [62, 34, -12], elbow: [0.7, 0.2, -1], palm: [-0.45, 0.1, -1], fingers: [0.35, 1, 0.05], grip: 'half' }),
};
const body = new Body3(PLAN, undefined, (t) => (t < OPEN ? WALK.hips(t).go : 0));
const NOD = LAND + 0.62;
const C0 = POSES.crouch as Record<string, number>, isArm = (k: string) => /^((ax|ay|az|el|fr|wf|wd|sg|hold|sp|to|tp|tk)[01]|k[01][1-4])/.test(k), arms = (o: object) => Object.fromEntries(Object.entries(o).filter(([k]) => isArm(k))), rest = (o: object) => Object.fromEntries(Object.entries(o).filter(([k]) => !isArm(k)));
const BEATS: Play['beats'] = [
  // (he sees us before he has stopped: his head comes round first)
  { at: -2, in: 0.1, feel: 'soft', to: { hy: -30 } }, { at: WALK.done - 0.75, in: 0.36, feel: 'soft', to: { hy: 0 } },
  // (first his weight goes over the foot that stays, then the other one is free to step out)
  { at: HI - 0.2, in: 0.26, feel: 'soft', to: { px: 20, py: 5, list: -3, side: -3, hr: 3 } },
  { at: HI, in: 0.34, feel: 'soft', to: { ...POSES.wave, hr: -13, hy: 4 } },
  { at: HI + 0.4, in: 0.2, feel: 'soft', to: { ...POSES.in, hr: -5, hy: 2 } }, { at: HI + 0.61, in: 0.2, feel: 'soft', to: { ...R(HI_AT, wave(-93, -30, -0.55)), hr: -14, hy: 6 } },
  { at: HI + 0.84, in: 0.3, feel: 'soft', to: { ...POSES.near, hr: 13, hy: -6, hp: 6 } }, { at: HI + 1.12, in: 0.2, feel: 'soft', to: { ...POSES.out, hr: 16, hy: -8, hp: 4 } }, // (he pushes himself back over the other foot, so the one he leaned on can come in)
  { at: HI + 1.32, in: 0.26, feel: 'soft', to: { ...POSES.back, hr: 7, hy: -4, hp: 6 } },
  { at: GO - 0.2, in: 0.44, feel: 'soft', to: { ...POSES.crouch, hr: 3, hy: -8, hp: 20 } }, { at: GO + 0.2, in: 0.16, feel: 'soft', to: { hp: 27, hr: 5, lean: 53 } }, { at: GO + 0.05, in: 0.17, feel: 'soft', to: { az0: C0.az0 - 9, az1: C0.az1 + 9 } },
  // (his arms start up while he is still going down: they pull him off the floor)
  { at: HOP.at + HOP.down - 0.13, in: 0.3, feel: 'soft', to: arms(POSES.fly) }, { at: HOP.at + HOP.down - 0.03, in: 0.17, feel: 'soft', to: { ...rest(POSES.fly), hp: 8, hr: 6, hy: 0 } },
  { at: OFF - 0.03, in: 0.16, feel: 'soft', to: { ...POSES.top, hp: -9, hr: -6 } },
  { at: LAND - 0.17, in: 0.14, feel: 'soft', to: { ...POSES.fall, hp: -6, hr: 0 } },
  { at: LAND - 0.02, in: 0.26, feel: 'pop', to: { ...POSES.thumb, hr: 8, hp: 4, hy: 5 } },
  // (a nod with it, from the chest up: down, up, down, and his hand says it too)
  { at: NOD - 0.1, in: 0.12, feel: 'soft', to: { hp: -8, lean: 1, py: 0 } }, { at: NOD, in: 0.16, feel: 'soft', to: { ...R({ ...TH_AT, py: 6, lean: 13, turn: 20 }, { ...THUMB, at: [-88, -2, 30] }), hp: 25, hr: 9 } },
  { at: NOD + 0.18, in: 0.18, feel: 'soft', to: { ...R({ ...TH_AT, py: 2, lean: 6, turn: 16 }, { ...THUMB, at: [-85, -10, 22] }), hp: -3 } }, { at: NOD + 0.38, in: 0.16, feel: 'soft', to: { hp: 17, lean: 10, py: 4 } }, { at: NOD + 0.56, in: 0.3, feel: 'soft', to: { hp: 0, lean: 3, py: 1, hr: 6 } },
  { at: UP - 0.06, in: 0.5, feel: 'soft', to: 'rest' }, { at: UP + 0.46, in: 0.24, feel: 'soft', to: { hy: -9, hr: 3 } }, { at: UP + 0.88, in: 0.26, feel: 'soft', to: { hy: 0, hr: 0 } },
];
export const plain: Costume = {
  id: 'plain', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [-32, 0], swaps: [-16], solid: true, real: body, own: Body3.own,
  body(f, F, k) {
    const c = new Clay(F, PAINT), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint();
    const hips = c.lump('hips', [c.hull('cloth', c.egg('hips', [0, -7, 0], [32, 11, 18]), c.egg('hips', [-16, 4, 0], [17, 13, 19], h0), c.egg('hips', [16, 4, 0], [17, 13, 19], h1))], { a: 0.14 });
    const ribs = c.egg('ribs', [0, -2, 0], [37, 25, 27]), belly = c.egg('belly', [0, 0, 1.5], [33, 18, 26]), hem = c.egg('hem', [0, -1, 0], [34.5, 7, 27]), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.4, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    const shirt = c.lump('shirt', [c.hull('shirt', belly, hem), c.hull('shirt', ribs, belly), c.hull('shirt', ribs, sh[0], throat), c.hull('shirt', ribs, sh[1], throat), { ...c.hull('trim', c.egg('ribs', [0, -19.6, 1.5], [15.5, 7, 14.5])), mark: { out: [0, 0, 1] as [number, number, number] } }, ...shirtFolds(c, 'fold', [37, 25, 27], [33, 18, 26])], { a: 0.15, z: 0, n: 44, wall: true });
    leg(c, 0, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', fold: 'crease', tab: 'sole', hips, at: h0 }); leg(c, 1, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', fold: 'crease', tab: 'sole', hips, at: h1 });
    c.lump('neck', [c.hull('skin', c.egg('ribs', [0, -20, 1], [13, 5, 12]), c.ball('ribs', [0, -32, 1], 12))], { z: 4 });
    c.lumps[hips].z = -40; const a0 = arm(c, 0, { skin: 'skin', fine: 'fine', sleeve: 'shirt', inside: 'inside', cuff: 'trim', body: shirt, at: s0 }), a1 = arm(c, 1, { skin: 'skin', fine: 'fine', sleeve: 'shirt', inside: 'inside', cuff: 'trim', body: shirt, at: s1 });
    const ofArm = new Set(c.names.flatMap((n, i) => (/^(fore|palm|finger|thumb|handline)/.test(n) ? [i] : []))), low = new Set(c.names.flatMap((n, i) => (/^(thigh|shin|ankle|foot|sole)/.test(n) ? [i] : []))); for (const i of low) c.lumps[i].z = (c.lumps[i].z ?? 0) - (/^thigh/.test(c.names[i]) ? 24 : 12); void a0; void a1;
    // (an arm is before his face or behind it: asked at the top of his neck, which goes forward with him when he bends)
    const neck = { bone: F.bones.indexOf('ribs'), at: [0, -32, 0] as [number, number, number] }, NEAR = 18;
    return [...k.floor({ rx: 62, op: 0.1, foot: 28 }), c.form('body', { ...neck, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { ...neck, from: NEAR, only: (l) => ofArm.has(l) })];
  },
  head: (f, v) => [{ name: 'face', svg: (q) => bareFace(f, v, q), deep: nodDeep(v), on: 'head', cell: 6 }],
  play: {
    open: OPEN, loop: LOOP, base: { ...base, ...REST }, beats: BEATS, breaths: 3,
    // (each joint a little after the one above it: 1 to 2 drawings, as measured on the official clips)
    lag: { px: 0, py: 0, list: 0, tip: 0, lean: 0.02, side: 0.03, turn: 0.03, ...Object.fromEntries([0, 1].flatMap((i) => [['sg', 0.03], ['ax', 0.04], ['ay', 0.04], ['az', 0.04], ['el', 0.075], ['fr', 0.1], ['wf', 0.11], ['wd', 0.11], ['k#1', 0.13], ['k#2', 0.14], ['k#3', 0.15], ['k#4', 0.16], ['sp', 0.14], ['to', 0.14], ['tp', 0.14], ['tk', 0.15]].map(([k, v]) => [(k as string).includes('#') ? (k as string).replace('#', `${i}`) : `${k}${i}`, v as number]))) },
    faces: { warm: { xp: 'happy', gaze: [0.1, 0] }, off: { xp: 'happy', gaze: [-0.5, 0] }, side: { xp: 'happy', gaze: [-0.45, 0.05] }, glad: { xp: 'laugh', gaze: [0, 0] }, set: { xp: 'happy', gaze: [0, -0.25] } }, mood: [[0, 'off'], [WALK.done - 0.8, 'warm'], [HI + 0.1, 'glad'], [HI + 0.92, 'warm'], [GO, 'set'], [LAND - 0.24, 'glad'], [NOD - 0.1, 'warm'], [NOD + 0.02, 'glad'], [NOD + 0.6, 'warm'], [UP + 0.4, 'side'], [UP + 0.86, 'warm']],
    play({ t, C }) { if (t < OPEN) { const h = WALK.hips(t), k = soft((t - WALK.done) / 0.4); C.px = mix(h.x, C.px, k); C.pz = mix(h.z, C.pz, k); C.py += h.py; C.face += h.face; C.lean += 9 * h.go; C.tip += 5 * h.go; } },
    own: (n) => body.step(n),
  },
  poses: POSES, film: { bg: 'FBE3A6', at: [0, 66], high: 380 },
};
