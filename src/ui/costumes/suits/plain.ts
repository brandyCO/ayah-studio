// The plain man, no costume: the proof that the body under every costume moves like a real one (kit/body3.ts; owner
// 2026-12-25: "Bones wrists and knees and foot human mechanics"). He walks in, stops, waves with his other hand on his hip,
// springs up with a thumb for you and settles again.
import type { Costume, Pose } from '../kit/build';
import { HEAD } from '../kit/build';
import { Body3, put, type Hold, type Plan, type Put } from '../kit/body3';
import { Clay, SKINS, arm, leg, type Paint } from '../kit/bodyArt';
import { bareDeep, bareFace } from '../kit/parts';
import type { SuitPose, Stance } from '../kit/frame';

const PAINT: Paint = { skin: SKINS[2], shirt: { c: '#2FA594', shade: '#1D7F7C', hi: '#5CC7B0', ink: '#0E4A50' }, cloth: { c: '#46598C', shade: '#33416F', hi: '#6579AE', ink: '#1C2447' }, shoe: { c: '#FFF7EA', shade: '#E3CDB8', hi: '#FFFFFF', ink: '#6A4A3C' }, sole: { c: '#E8874A', shade: '#C4633A', hi: '#F7A66C', ink: '#6A2F1F' }, under: { c: '#C4633A', shade: '#C4633A', hi: '#C4633A', ink: '#6A2F1F' } };
const STANCE: Stance<SuitPose> = { deg: -14, pose: { still: true, xp: 'happy', arms: [{ s: [-35, 84, 0], e: [-46, 124, 0], h: [-48, 162, 8] }, { s: [35, 84, 0], e: [46, 124, 0], h: [48, 162, 8] }], legs: [[[-18, 138, 0], [-19, 168, 4], [-20, 199, 0]], [[18, 138, 0], [19, 168, 4], [20, 199, 0]]], head: { turn: 0, tilt: 0, y: 0, gaze: [0.2, 0] } } };

const OPEN = 0, LOOP = 6;
const PLAN: Plan = { feet: [[-22, 0, -34], [24, 4, 14]], open: OPEN, loop: LOOP };
const base = Body3.base({ face: -14 }), R = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
const REST = R({ px: 4, list: 4, side: -3, turn: 4 }, { at: [-46, 50, 10], elbow: [-0.6, 0, -1], palm: [0.9, 0, -0.4], fingers: [0.12, 1, 0.25], grip: 'ease' }, { at: [47, 50, 8], elbow: [0.6, 0, -1], palm: [-0.9, 0, -0.4], fingers: [-0.12, 1, 0.25], grip: 'ease' });
const body = new Body3(PLAN, (): [Hold?, Hold?] => []);
export const POSES: Record<string, Pose> = {
  rest: REST,
  wave: R({ px: -8, list: -5, side: 5, turn: -6 }, { at: [-66, -42, 18], elbow: [-0.7, 1, 0], palm: [0, 0, 1], fingers: [-0.25, -1, 0.1], grip: 'open' }, { at: [43, -10, 10], on: 'hips', elbow: [1, 0, -0.5], palm: [0.1, 0.5, -1], fingers: [-0.9, 0.35, 0.15], grip: 'fist' }),
  thumb: R({ px: 0 }, { at: [-46, 0, 42], elbow: [-0.9, 0.7, -0.2], palm: [0.9, 0.1, 0.1], fingers: [0.5, -0.1, 0.9], grip: 'thumb' }, { at: [49, 40, -8], elbow: [0.8, 0, -1], palm: [-0.9, 0, -0.4], fingers: [0, 1, 0.1], grip: 'fist' }),
  crouch: R({ py: 24, lean: 26, tip: 18, turn: 0 }, { at: [-46, 28, -28], elbow: [-0.6, 0, -1], palm: [0.9, 0, 0], fingers: [0, 1, -0.4], grip: 'half' }, { at: [46, 28, -28], elbow: [0.6, 0, -1], palm: [-0.9, 0, 0], fingers: [0, 1, -0.4], grip: 'half' }),
};
export const plain: Costume = {
  id: 'plain', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [], solid: true, own: Body3.own,
  body(f, F, k) {
    const c = new Clay(F, PAINT), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint();
    const hips = c.lump('hips', [c.hull('cloth', c.egg('hips', [0, -6, 0], [32, 12, 25]), c.egg('hips', [-15, 5, 0], [18, 13, 21], h0), c.egg('hips', [15, 5, 0], [18, 13, 21], h1))], { a: 0.14 });
    const ribs = c.egg('ribs', [0, -2, 0], [37, 25, 27]), belly = c.egg('belly', [0, 0, 1.5], [33, 18, 26]), hem = c.egg('hips', [0, -2, 0], [34.5, 7, 27]), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.4, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    const shirt = c.lump('shirt', [c.hull('shirt', belly, hem), c.hull('shirt', ribs, belly), c.hull('shirt', ribs, sh[0], throat), c.hull('shirt', ribs, sh[1], throat)], { a: 0.15, z: 0 });
    leg(c, 0, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', hips, at: h0 }); leg(c, 1, { cloth: 'cloth', skin: 'skin', shoe: 'shoe', sole: 'sole', under: 'under', hips, at: h1 });
    c.lump('neck', [c.hull('skin', c.egg('ribs', [0, -20, 1], [13, 5, 12]), c.ball('ribs', [0, -32, 1], 12))], { z: 4 });
    c.lumps[hips].z = -40; const a0 = arm(c, 0, { skin: 'skin', sleeve: 'shirt', body: shirt, at: s0 }), a1 = arm(c, 1, { skin: 'skin', sleeve: 'shirt', body: shirt, at: s1 });
    const ofArm = new Set(c.names.flatMap((n, i) => (/^(sleeve|upper|fore|palm|finger|thumb)/.test(n) ? [i] : []))), low = new Set(c.names.flatMap((n, i) => (/^(thigh|shin|ankle|foot|sole)/.test(n) ? [i] : []))); for (const i of low) c.lumps[i].z = (c.lumps[i].z ?? 0) - 40; void a0; void a1;
    const ribsAt = F.bones.indexOf('ribs'), NEAR = 21;
    return [...k.floor({ rx: 62, op: 0.1 }), c.form('body', { bone: ribsAt, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { bone: ribsAt, from: NEAR, only: (l) => ofArm.has(l) })];
  },
  head: (f, v) => [{ name: 'face', svg: (q) => bareFace(f, v, q), deep: bareDeep(v), on: 'head', cell: 9 }],
  play: { loop: LOOP, base: { ...base, ...REST }, faces: { warm: { xp: 'happy', gaze: [0.1, 0] } }, mood: [[0, 'warm']], beats: [], breaths: 2, own: (n) => body.step(n) },
  poses: POSES, film: { bg: 'FBE3A6', at: [0, 66], high: 380 },
};
