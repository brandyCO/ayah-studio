// The pearl diver on a body with real joints (kit/body3.ts): a sun-browned man in a navy tunic with its sleeves rolled up, a rope
// tied round his waist, white trousers rolled to the calf, bare feet, a white knitted cap. And a pearl as big as half of him.
// It is his. It is too big for anyone, and it is his.
import { Lathe, View, fill, inside, line, mass, oval, poly, shift, type Tone } from '../../costume3d';
import { HEAD, type Costume, type Play, type Pose } from '../kit/build';
import { Body3, GROUND, kick, put, type Plan, type Put } from '../kit/body3';
import { Dangle } from '../kit/dangle';
import { Clay, SKINS, arm, fine, rolledLeg, rope3, shirtFolds, type Paint } from '../kit/bodyArt';
import { bareFace, n2 as n, nodDeep } from '../kit/parts';
import { lit, turned as round } from '../kit/stuff';
import { turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';

const flat = (c: string) => ({ c, shade: c, hi: c, ink: c });
const PAINT: Paint = {
  skin: SKINS[4], hollow: flat('#A9623E'), nick: flat('#8A4A2E'), nail: flat('#E9B68C'), fine: fine(SKINS[4], '#8A4A2E'), navy: { c: '#2B5CB0', shade: '#1C3E86', hi: '#5C8DDC', ink: '#0E1B4C' }, hem: { c: '#1F4690', shade: '#15306C', hi: '#3F6DBE', ink: '#0E1B4C' }, inside: flat('#0E1B4C'), fold: flat('#16306E'),
  linen: { c: '#F6EBD6', shade: '#D8BFA8', hi: '#FFFAF0', ink: '#57392F' }, roll: { c: '#FFF8EA', shade: '#E2CBB2', hi: '#FFFFFF', ink: '#57392F' }, crease: flat('#B4937F'), dark: flat('#57392F'),
  rope: { c: '#E0A65C', shade: '#B9743A', hi: '#FBD08E', ink: '#5A2A18' }, strand: flat('#A8632F'), wood: { c: '#8A5630', shade: '#5E361C', hi: '#B98550', ink: '#2E160C' }, button: { c: '#FFF4DE', shade: '#D8BFA8', hi: '#FFFFFF', ink: '#0E1B4C' },
};
const CAP: Tone = { c: '#FFFDF7', sh: '#7A6AA8', op: 0.3, hi: '#FFFFFF', back: '#E8DDF0', ink: '#3A2E58' };
const STANCE: Stance<SuitPose> = { deg: -14, pose: { still: true, xp: 'happy', arms: [{ s: [-35, 84, 0], e: [-46, 124, 0], h: [-48, 162, 8] }, { s: [35, 84, 0], e: [46, 124, 0], h: [48, 162, 8] }], legs: [[[-18, 138, 0], [-19, 168, 4], [-20, 199, 0]], [[18, 138, 0], [19, 168, 4], [20, 199, 0]]], head: { turn: 0, tilt: 0, y: 0, gaze: [0.2, 0] } } };

// ---------- his cap
/** The cap: a dome of white knit sitting down to his brow and over his ears' tops, a ribbed band at its edge. */
const CAPL = new Lathe([[-84, 0.5, 0.5, 0, -4], [-82.4, 18, 17, 0, -4], [-78, 34, 33, 0, -4], [-71, 46, 45, 0, -4], [-62, 54, 53, 0, -4], [-52, 58.4, 57.4, 0, -4], [-43, 60, 59, 0, -4], [-36, 60.4, 59.4, 0, -5], [-28, 59, 57, 0, -6], [-20, 56.4, 54.4, 0, -7], [-12, 52, 50, 0, -8]]);
/** Its edge: down at the brow in front, low behind the ears and over the nape. */
const capEdge = (t: number) => -37 + 24 * ((1 - Math.cos((t * Math.PI) / 180)) / 2) ** 1.5;
function cap(v: View): string {
  const out = CAPL.outline(v, undefined, capEdge), rows = [-76, -66, -56].map((y) => line(CAPL.ring(() => y, v), CAP.sh!, 1.3, ' stroke-opacity=".28"')).join('');
  const dots = Array.from({ length: 24 }, (_, j) => j * 15 - 180).filter((t) => CAPL.face(t, -47, v) > 0.25).map((t) => fill(CAPL.decal(t, -47, oval(0, 0, 1.6, 1.6, 10), v), '#B8B0D6')).join('');
  return mass([out], CAP, { ...lit(round(CAPL, v, 0.4), 'knit', CAP), over: rows + dots + line(Array.from({ length: 30 }, (_, j) => j * 12 - 180).filter((t) => CAPL.face(t, capEdge(t) - 3, v) > 0.2).map((t) => CAPL.line([[t, capEdge(t) - 5], [t, capEdge(t)]], v)).join(''), CAP.sh!, 1.1, ' stroke-opacity=".35"') });
}

// ---------- the pearl, on its own bone: drawn round its middle
const PC: V3 = [-118, 126, 0], R = 84;
function pearlArt(): string {
  const [cx, cy] = PC, O = poly(oval(cx, cy, R, R, 72)), arc = (k: number, a0: number, a1: number) => { let d = ''; for (let a = a0; a <= a1; a += 4) { const q = (a * Math.PI) / 180; d += `${d ? 'L' : 'M'}${n(cx + Math.cos(q) * R * k)},${n(cy + Math.sin(q) * R * k)}`; } return d; };
  return `<defs><radialGradient id="pdcP" cx="${n(cx - R * 0.35)}" cy="${n(cy - R * 0.4)}" r="${n(R * 1.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFBF2"/><stop offset=".42" stop-color="#F8EEDF"/><stop offset=".7" stop-color="#E4D3DC"/><stop offset="1" stop-color="#BFA6C0"/></radialGradient>`
    + `<radialGradient id="pdcF" cx="${n(cx + R * 0.1)}" cy="${n(cy + R * 1.05)}" r="${n(R * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient></defs>`
    + `<path d="${O}" fill="url(#pdcP)"/>` + inside(O, `<circle cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="url(#pdcF)"/><path d="${arc(0.84, 205, 262)}" fill="none" stroke="#F2C0D0" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/><path d="${arc(0.84, 262, 300)}" fill="none" stroke="#C8E8E4" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/>`)
    + `<ellipse cx="${n(cx - R * 0.4)}" cy="${n(cy - R * 0.44)}" rx="${n(R * 0.15)}" ry="${n(R * 0.08)}" fill="#FFFFFF" transform="rotate(-38 ${n(cx - R * 0.4)} ${n(cy - R * 0.44)})"/><path d="${O}" fill="none" stroke="#54394A" stroke-width="2.8"/>`;
}
/** A faint swirl of colour inside the pearl, on its own bone: it turns as the pearl rolls. */
function swirlArt(): string {
  const [cx, cy] = PC, band = (a0: number, k0: number, k1: number) => { let d = ''; for (let i = 0; i <= 24; i++) { const u = i / 24, a = ((a0 + u * 150) * Math.PI) / 180, r = R * (k0 + (k1 - k0) * u); d += `${d ? 'L' : 'M'}${n(cx + Math.cos(a) * r)},${n(cy + Math.sin(a) * r)}`; } return d; };
  return `<g fill="none" stroke-linecap="round"><path d="${band(10, 0.18, 0.74)}" stroke="#F2C0D0" stroke-opacity=".34" stroke-width="9"/><path d="${band(190, 0.18, 0.74)}" stroke="#C8E8E4" stroke-opacity=".38" stroke-width="9"/><path d="${band(100, 0.3, 0.62)}" stroke="#E8D8F2" stroke-opacity=".3" stroke-width="6"/></g>`;
}
/** His shade on the pearl where he stands or lies on it: a slice of the ball under its top. */
const touch = () => `<path d="M${n(PC[0] - 46)} ${n(PC[1] - R + 14)} Q${n(PC[0])} ${n(PC[1] - R - 11)} ${n(PC[0] + 46)} ${n(PC[1] - R + 14)} Q${n(PC[0])} ${n(PC[1] - R + 27)} ${n(PC[0] - 46)} ${n(PC[1] - R + 14)} Z" fill="#8C6FA6" fill-opacity=".34"/>`;
const pearlShadow = () => `<ellipse cx="${n(PC[0] + 6)}" cy="${n(PC[1] + R + 2)}" rx="${n(R * 0.7)}" ry="9" fill="#2A3A5A" fill-opacity=".24"/>`;


// ---------- his poses
const base = Body3.base({ face: -14 }), at = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
/** ... and with feet of their own to place. */
const legs = (o: Pose, ...f: [Parameters<typeof kick>[2]?, Parameters<typeof kick>[2]?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(f[0] ? kick(C, 0, f[0]) : { ok0: 0 }), ...(f[1] ? kick(C, 1, f[1]) : { ok1: 0 }) }; };
/** The pearl's middle in his space (behind him, so it stands a little higher in the picture); a place on it, seen from there. */
const DEEP = -54, MID = GROUND - R, onPearl = (X: number, x: number, y: number, z: number, over = 0): V3 => { const l = Math.hypot(x, y, z); return [X + (x / l) * (R + over), MID + (y / l) * (R + over), DEEP + (z / l) * (R + over)]; };
/** How high its top is under a foot at (x, z), and how it slopes down along that foot. */
const topAt = (X: number, x: number, z: number, yaw: number): { up: number; pitch: number } => { const u = (x - X) / R, w = (z - DEEP) / R, h = Math.sqrt(Math.max(0.05, 1 - u * u - w * w)), y = (yaw * Math.PI) / 180; return { up: R + R * h, pitch: (Math.atan2(u * Math.sin(y) + w * Math.cos(y), h) * 180) / Math.PI }; };
export const POSES: Record<string, Pose> = {
  // (it is his: one hand laid on it, the other in his side, his weight on the leg beside it)
  proud: at({ px: -8, py: 2, list: 11, side: -10, turn: 6, tip: 3, lean: -6 }, { on: 'world', at: onPearl(-118, 0.34, -0.62, 0.7, 4), elbow: [-0.5, 1, 0.3], palm: [-0.34, 0.62, -0.7], fingers: [-0.8, -0.6, -0.1], grip: 'soft' }, { at: [46, -20, 7], on: 'hips', elbow: [1, 0.2, -0.55], palm: [0.1, 0.55, -1], fingers: [-0.86, 0.5, 0.2], grip: 'fist' }),
  // (his back against it, his heels dug in, both legs driving; one hand flat on it behind him, the other braced on his knee)
  heave: at({ px: 17, py: 34, face: 62, tip: -30, lean: -46, turn: -8, list: 0, side: 0, kn0: 4, kn1: 4 }, { on: 'world', at: onPearl(-118, 0.6, 0.06, 0.8, 5), elbow: [0.2, 1, 0.6], palm: [-0.7, 0.1, -0.7], fingers: [-0.5, -1, 0.35], grip: 'open' }, { on: 'world', at: [62, 146, -20], elbow: [0.4, -1, 0], palm: [-0.35, 1, 0], fingers: [1, 0.6, 0.25], grip: 'soft' }),
  // (flat on his back, one knee up, the other leg just fallen; his arms where they dropped)
  lie: at({ px: 30, py: 66, pz: 6, face: 66, tip: -84, lean: -82, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, { on: 'world', at: [-8, 209, 70], elbow: [-1, 0.5, 0.6], palm: [-0.1, -1, 0.35], fingers: [0.7, 0.1, 0.8], grip: 'soft' }, { on: 'world', at: [21, 167, -24], elbow: [1, 0.6, -0.8], palm: [0, 1, 0.3], fingers: [-1, 0.15, 0.35], grip: 'soft' }),
};
{ const X = 0, o = { px: X + 4, py: -2 * R + 6, pz: DEEP, face: -64, lean: 14, tip: 6, turn: 12, list: -4, side: 6 };
  POSES.run = legs(at(o, { at: [-50, -34, 24], elbow: [-1, 0.6, -0.4], palm: [0.2, 0.6, 1], fingers: [-0.8, -0.8, 0.2], grip: 'open' }, { at: [72, -20, -26], elbow: [0.4, 1, -0.6], palm: [0.3, 0.8, 0.6], fingers: [1, -0.4, -0.2], grip: 'open' }), undefined, { at: [X + 38, 0, DEEP + 14], toes: [0.05, 1, 0.1], sole: [1, -0.1, 0] });
  // (belly and cheek on it, both arms as far round it as they go, his legs hanging down behind)
  const h = { px: X + 26, py: 33 - 130, pz: -72, face: -37, tip: 80, lean: 92, turn: 0, list: 6, side: 0 };
  POSES.hug = legs(at(h, { on: 'world', at: onPearl(X, -0.8, -0.6, 0.12, 4), elbow: [-0.6, -0.6, 0.6], palm: [0.8, 0.6, -0.1], fingers: [-0.45, 0.8, 0.3], grip: 'open' }, { on: 'world', at: onPearl(X, 0.56, -0.5, 0.66, 4), elbow: [1, -0.5, 0.2], palm: [-0.56, 0.5, -0.66], fingers: [0.2, 0.9, 0.5], grip: 'open' }), { at: [X + 78, 52, -108], toes: [0.6, 0.5, -0.6], sole: [0.5, -0.8, -0.2] }, { at: [X + 92, 74, -86], toes: [0.8, 0.6, -0.3], sole: [0.6, -0.8, 0] }); }
const XS = (t: number) => (t < 2 ? -118 : t < 3 ? -250 : 0);
const PLAN: Plan = { feet: [[-19, 6, -34], [21, -6, 22]], open: 0, loop: 6, steps: [{ i: 0, up: 1, down: 1.1, x: 78, z: 24, yaw: 68, keep: -32 }, { i: 1, up: 1.2, down: 1.3, x: 60, z: -34, yaw: 86, keep: -26 }, { i: 0, up: 2, down: 2.1, x: 74, z: 24, yaw: 78 }, { i: 1, up: 2.2, down: 2.3, x: 124, z: -16, yaw: 74, keep: -62 }, { i: 0, up: 3, down: 3.1, x: -8, z: DEEP - 8, yaw: -80 }, { i: 1, up: 3.2, down: 3.3, x: 16, z: DEEP + 12, yaw: -76 }, { i: 0, up: 5, down: 5.1, x: -19, z: 6, yaw: -34 }, { i: 1, up: 5.2, down: 5.3, x: 21, z: -6, yaw: 22 }],
  over: (t, _i, f) => (t < 3 || t >= 5 ? f : { ...f, ...topAt(0, f.x, f.z, f.yaw) }) };
const body = new Body3(PLAN);
/** The rope: tied at his left side, its two ends hang over his skirt and his thighs by their own weight. */
const KNOT = 68, TIED: V3 = [Math.sin((KNOT * Math.PI) / 180) * 32, 9, Math.cos((KNOT * Math.PI) / 180) * 25 + 2];
const ENDS = [[-3, 2], [3.5, 3]].map(([dx, joints], i) => new Dangle({ bones: Array.from({ length: joints }, (_, j) => `end${i}${j}`), long: 7.5, from: 'belly', at: [TIED[0] + dx * 0.4, TIED[1], TIED[2] - dx], r: 2.8, round: [{ bone: 'th0', r: 17, long: 34 }, { bone: 'th1', r: 17, long: 34 }, { bone: 'hips', wide: 34, deep: 27, y: [-16, 14] }, { bone: 'belly', wide: 34, deep: 26.5, y: [-12, 14] }], calm: 0.3 + 0.08 * i }));
const HOME = { ...base, ...POSES.proud, ok0: 0, hy: 0, hr: 0, hh: 0, hp: 0, hx: 0 };
const BEATS: Play['beats'] = [{ at: 0, in: 0.1, feel: 'soft', to: POSES.proud }, { at: 1, in: 0.4, feel: 'soft', to: { ...POSES.heave, hy: 46, hr: -4, hp: 12, hx: 2, hh: -8 } }, { at: 2, in: 0.4, feel: 'soft', to: { ...POSES.lie, hx: -4, hy: 50, hr: -90, hh: 2, hp: 0 } }, { at: 3, in: 0.4, feel: 'soft', to: { ...POSES.run, hy: -30, hr: 4, hh: 0, hp: 8 } }, { at: 4, in: 0.4, feel: 'soft', to: { ...POSES.hug, hy: -20, hr: -66, hh: 4, hx: 9, hp: 0 } }, { at: 5.2, in: 0.4, feel: 'soft', to: { ...HOME, ok1: 0 } }];
export const pearldiver4: Costume = {
  id: 'pearldiver4', who: { body: 0, skin: 4, hair: 1, beard: 2 }, stance: STANCE, heads: [-32, 0, 60], swaps: [-16, 30], solid: true, real: body,
  own: () => ({ ...Body3.own(), ...ENDS[0].own(), ...ENDS[1].own(), pearlB: { on: 'world', at: PC }, swirlB: { on: 'world', at: PC }, touchB: { on: 'world', at: [PC[0], PC[1] - R, 0] } }),
  body(f, F, k) {
    const c = new Clay(F, PAINT), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint(), RIBS: V3 = [37.5, 25, 27.5], BELLY: V3 = [33, 16.5, 25.6];
    const hips = c.lump('hips', [c.hull('linen', c.egg('hips', [0, -7, 0], [31, 11, 18]), c.egg('hips', [-16, 4, 0], [17, 13, 19], h0), c.egg('hips', [16, 4, 0], [17, 13, 19], h1))], { a: 0.14 });
    const legs = ([0, 1] as const).map((i) => rolledLeg(c, i, { cloth: 'linen', roll: 'roll', skin: 'skin', hollow: 'hollow', line: 'nick', nail: 'nail', fold: 'crease', inside: 'dark', hips, at: i ? h1 : h0 }));
    const ribs = c.egg('ribs', [0, -2, 0], RIBS), belly = c.egg('belly', [0, 1, 1], BELLY), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.8, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    // (his tunic below the rope lies on both thighs and goes with them, one skirt with a lighter hem under it)
    const skirt = (y: number, w: number, h: number) => { const top = c.egg('hem', [0, 1, 0], [32.5, 5, 25.8]), a = [0, 1].map((i) => c.egg([[`th${i}`, 0.72], ['hips', 0.28]], [i ? 1.5 : -1.5, y, 0.6], [17.6 + w, h, 19.4 + w])), m = c.egg([['th0', 0.35], ['th1', 0.35], ['hips', 0.3]], [0, y + 0.6, 1.4], [18, h, 20.4 + w]); const tie = c.egg('belly', [0, 8.6, 0], [31, 2.4, 24]); return [[tie, top, a[0], m], [tie, top, a[1], m]]; };
    const over = legs.map((l) => l.thigh), low = c.lump('hem', skirt(-0.6, 0.6, 8).map((q) => c.hull('hem', ...q)), { a: 0.1, n: 40, round: over }), sk = c.lump('skirt', skirt(-3.6, 0.3, 8).map((q) => c.hull('navy', ...q)), { a: 0.12, n: 40, z: 0.02, round: [...over, low], ink: 0.9, soft: true });
    const dot3 = (x: number, y: number, r: number): number => c.egg('ribs', [x, y, RIBS[2] * Math.sqrt(1 - (x / RIBS[0]) ** 2 - (y / 40) ** 2) + 0.4], [r, r, r]);
    const tunic = c.lump('tunic', [c.hull('navy', ribs, belly), c.hull('navy', ribs, sh[0], throat), c.hull('navy', ribs, sh[1], throat), ...shirtFolds(c, 'fold', RIBS, BELLY), { ...c.hull('fold', dot3(0, -10, 0.9), dot3(0, 17, 0.9)), mark: { out: [0, 0, 1] as V3 } }, ...[0, 9.5].map((y) => ({ ...c.hull('button', dot3(3.6, y, 2.1)), mark: { out: [0, 0, 1] as V3 } }))], { a: 0.15, n: 44, wall: true });
    rope3(c, { rope: 'rope', strand: 'strand', bone: 'belly', ends: ENDS.map((q) => q.h.bones), long: 7.5, over: [sk, ...over], r: [30, 23.4], y: 9, round: [tunic, sk], back: [low, hips], knot: KNOT });
    c.lump('neck', [c.hull('skin', c.egg('ribs', [0, -20, 1], [13, 5, 12]), c.ball('ribs', [0, -32, 1], 12))], { z: 4 });
    c.lumps[hips].z = -40; const o = { skin: 'skin', fine: 'fine', sleeve: 'navy', inside: 'inside', cuff: 'hem', body: tunic, long: 24, whole: true }; arm(c, 0, { ...o, at: s0 }); arm(c, 1, { ...o, at: s1 });
    const ofArm = new Set(c.names.flatMap((q, i) => (/^(fore|palm|finger|thumb|handline)/.test(q) ? [i] : []))); c.names.forEach((q, i) => { if (/^(thigh|shin|foot|toe)/.test(q)) c.lumps[i].z = (c.lumps[i].z ?? 0) - (/^thigh/.test(q) ? 24 : 12); });
    const neck = { bone: F.bones.indexOf('ribs'), at: [0, -32, 0] as V3 }, NEAR = 18;
    return [...k.floor({ rx: 62, op: 0.12, foot: 26 }), { name: 'pshadow', svg: pearlShadow(), on: 'pearlB', cell: 60, placed: true }, { name: 'pearl', svg: pearlArt(), on: 'pearlB', cell: 60, placed: true }, { name: 'swirl', svg: swirlArt(), on: 'swirlB', cell: 60, placed: true }, { name: 'touch', svg: touch(), on: 'touchB', cell: 60, placed: true },
      c.form('body', { ...neck, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { ...neck, from: NEAR, only: (l) => ofArm.has(l) })];
  },
  head(f, v) {
    const shade = fill(shift(CAPL.outline(v, (t) => capEdge(t) - 10, capEdge), 2, 5), '#3A2E58', ' fill-opacity=".25"');
    return [{ name: 'face', svg: (q) => bareFace(f, v, q, shade), deep: nodDeep(v), on: 'head', cell: 6 }, { name: 'cap', svg: cap(v), deep: nodDeep(v), on: 'head', cell: 8 }];
  },
  play: {
    open: 0, loop: 6, base: { ...base, ...POSES.proud }, beats: BEATS, breaths: 2,
    faces: { proud: { xp: 'happy', gaze: [0.1, 0] }, push: { xp: 'wow', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true, tight: 'hard' } } }, oh: { xp: 'wow', gaze: [-0.4, -0.9], act: { mouth: 'part' } }, wow: { xp: 'wow', gaze: [-0.4, 0.3], act: { mouth: 'gasp' } }, bliss: { xp: 'think', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, low: [1, 1] } } }, mood: [[0, 'proud'], [1, 'push'], [2, 'oh'], [3, 'wow'], [4, 'bliss'], [5, 'proud']],
    own(q) { body.step(q); ENDS.forEach((e) => e.step(q)); const cx = XS(q.t); q.P.pearlB = mat(turned(0), [cx, PC[1], 0]); q.P.swirlB = mat(turned(0), [cx, PC[1], 0]); const [wide, slip] = q.t > 3 && q.t < 4 ? [0.55, -0.2] : q.t > 4 && q.t < 5 ? [1.5, 0.12] : [0.001, 0], T = turned(slip), g = Math.min(1, wide); q.P.touchB = mat([T[0] * wide, T[1] * g, 0, T[3] * wide, T[4] * g, 0, 0, 0, 1], [cx + Math.sin(slip) * R, PC[1] - Math.cos(slip) * R, 0]); },
  },
  poses: POSES, film: { bg: '86CFC6', at: [-60, 40], high: 420 },
};
