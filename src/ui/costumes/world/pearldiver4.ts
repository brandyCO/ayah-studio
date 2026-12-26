// The pearl diver on a body with real joints (kit/body3.ts): a sun-browned man in a navy tunic with its sleeves rolled up, a rope
// tied round his waist, white trousers rolled to the calf, bare feet, a white knitted cap. And a pearl as big as half of him.
// It is his. It is too big for anyone, and it is his.
import { Lathe, View, fill, inside, line, mass, oval, poly, shift, type Tone } from '../../costume3d';
import { HEAD, acting, mouthAt, type Costume, type Play, type Pose } from '../kit/build';
import { Body3, GROUND, armsOf, grip, hopTimes, kick, put, trunkOf, type Foot, type Hold, type Hop, type Plan, type Put } from '../kit/body3';
import { arrive } from '../../rig/act';
import { Dust } from '../kit/dust';
import { Dangle } from '../kit/dangle';
import { Clay, SKINS, arm, fine, rolledLeg, rope3, type Paint } from '../kit/bodyArt';
import { bareFace, n2 as n, nodDeep } from '../kit/parts';
import { lit, turned as round } from '../kit/stuff';
import { mix, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import type { Hull } from '../../rig/form';

const flat = (c: string) => ({ c, shade: c, hi: c, ink: c });
const PAINT: Paint = {
  skin: SKINS[4], hollow: flat('#A9623E'), nick: flat('#8A4A2E'), nail: flat('#E9B68C'), fine: fine(SKINS[4], '#8A4A2E'), navy: { c: '#2B5CB0', shade: '#1C3E86', hi: '#5C8DDC', ink: '#0E1B4C' }, hem: { c: '#1F4690', shade: '#15306C', hi: '#3F6DBE', ink: '#0E1B4C' }, inside: flat('#0E1B4C'), fold: flat('#16306E'),
  linen: { c: '#F6EBD6', shade: '#D8BFA8', hi: '#FFFAF0', ink: '#57392F' }, roll: { c: '#FFF8EA', shade: '#E2CBB2', hi: '#FFFFFF', ink: '#57392F' }, crease: flat('#B4937F'), thread: flat('#D3BA9E'), wet: { c: '#D9C6AF', shade: '#B79E8E', hi: '#F3E8D8', ink: '#57392F' }, wetroll: { c: '#D3BEA5', shade: '#AE9384', hi: '#F3E8D8', ink: '#57392F' }, dip: flat('#1D428F'), dark: flat('#57392F'),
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
  const [cx, cy] = PC, O = poly(oval(cx, cy, R, R, 240)), arc = (k: number, a0: number, a1: number) => { let d = ''; for (let a = a0; a <= a1; a += 4) { const q = (a * Math.PI) / 180; d += `${d ? 'L' : 'M'}${n(cx + Math.cos(q) * R * k)},${n(cy + Math.sin(q) * R * k)}`; } return d; };
  return `<defs><radialGradient id="pdcP" cx="${n(cx - R * 0.35)}" cy="${n(cy - R * 0.4)}" r="${n(R * 1.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFBF2"/><stop offset=".42" stop-color="#F8EEDF"/><stop offset=".7" stop-color="#E4D3DC"/><stop offset="1" stop-color="#BFA6C0"/></radialGradient>`
    + `<radialGradient id="pdcF" cx="${n(cx + R * 0.1)}" cy="${n(cy + R * 1.05)}" r="${n(R * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient></defs>`
    + `<path d="${O}" fill="url(#pdcP)"/>` + inside(O, `<circle cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="url(#pdcF)"/><path d="${arc(0.84, 205, 262)}" fill="none" stroke="#F2C0D0" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/><path d="${arc(0.84, 262, 300)}" fill="none" stroke="#C8E8E4" stroke-opacity=".8" stroke-width="3.5" stroke-linecap="round"/>`)
    + `<ellipse cx="${n(cx - R * 0.4)}" cy="${n(cy - R * 0.44)}" rx="${n(R * 0.15)}" ry="${n(R * 0.08)}" fill="#FFFFFF" transform="rotate(-38 ${n(cx - R * 0.4)} ${n(cy - R * 0.44)})"/><path d="${O}" fill="none" stroke="#54394A" stroke-width="2.8"/>`;
}
/** A faint swirl of colour inside the pearl, on its own bone: it turns as the pearl rolls. */
function swirlArt(): string {
  const [cx, cy] = PC, band = (a0: number, k0: number, k1: number) => { let d = ''; for (let i = 0; i <= 24; i++) { const u = i / 24, a = ((a0 + u * 150) * Math.PI) / 180, r = R * (k0 + (k1 - k0) * u); d += `${d ? 'L' : 'M'}${n(cx + Math.cos(a) * r)},${n(cy + Math.sin(a) * r)}`; } return d; };
  return `<g fill="none" stroke-linecap="round"><path d="${band(10, 0.18, 0.74)}" stroke="#F2C0D0" stroke-opacity=".55" stroke-width="9"/><path d="${band(190, 0.18, 0.74)}" stroke="#C8E8E4" stroke-opacity=".62" stroke-width="9"/><path d="${band(100, 0.3, 0.62)}" stroke="#DCC4EC" stroke-opacity=".5" stroke-width="6"/></g>`;
}
/** His right cheek and jaw pressed flat on it (param `cheek`): what stands out past the ball's curve goes back towards it, and a little aside. */
const pressed = (_: V3, x: number, y: number): V3 => { const over = Math.max(0, -x * 0.98 + y * 0.18 - 42 - (y - 26) ** 2 / (2 * R)), k = over * 0.6 * soft(over / 9); return [k * 0.98, -k * 0.18 + Math.sign(y - 20) * k * 0.2, 0]; };
/** His shade on the pearl where he stands or lies on it: a slice of the ball under its top. */
const touch = () => `<path d="M${n(PC[0] - 46)} ${n(PC[1] - R + 14)} Q${n(PC[0])} ${n(PC[1] - R - 11)} ${n(PC[0] + 46)} ${n(PC[1] - R + 14)} Q${n(PC[0])} ${n(PC[1] - R + 27)} ${n(PC[0] - 46)} ${n(PC[1] - R + 14)} Z" fill="#8C6FA6" fill-opacity=".34"/>`;
const pearlShadow = () => `<ellipse cx="${n(PC[0] + 6)}" cy="${n(PC[1] + R + 2)}" rx="${n(R * 0.7)}" ry="9" fill="#2A3A5A" fill-opacity=".24"/>`;


// ---------- his poses
/** The loop, and its moments: the pearl gives, it is back and knocks at his head, he crouches for the jump. */
const LOOP = 11.4, GIVE = 3.62, KNOCK = 5.06, CROUCH = 5.85;
const legsOf = (o: Pose): Pose => Object.fromEntries(Object.entries(o).filter(([k]) => /^o[kxyzabc][01]$/.test(k)));
const base = Body3.base({ face: -14 }), at = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
/** ... and with feet of their own to place. */
const legs = (o: Pose, ...f: [Parameters<typeof kick>[2]?, Parameters<typeof kick>[2]?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(f[0] ? kick(C, 0, f[0]) : { ok0: 0 }), ...(f[1] ? kick(C, 1, f[1]) : { ok1: 0 }) }; };
/** The pearl's middle in his space (behind him, so it stands a little higher in the picture); a place on it, seen from there. */
const DEEP = -54, MID = GROUND - R, onPearl = (X: number, x: number, y: number, z: number, over = 0): V3 => { const l = Math.hypot(x, y, z); return [X + (x / l) * (R + over), MID + (y / l) * (R + over), DEEP + (z / l) * (R + over)]; };
/** How high its top is under a foot at (x, z), and how it slopes down along that foot. */
const topAt = (X: number, x: number, z: number, yaw: number): { up: number; pitch: number } => { const u = (x - X) / R, w = (z - DEEP) / R, h = Math.sqrt(Math.max(0.05, 1 - u * u - w * w)), y = (yaw * Math.PI) / 180; return { up: R + R * h, pitch: (Math.atan2(u * Math.sin(y) + w * Math.cos(y), h) * 180) / Math.PI }; };
/** His near palm at rest on its shoulder, right on its edge, the fingers along its curve. */
const REST: V3 = [0.26, -0.9, 0.36], OWN: Put = { on: 'world', at: onPearl(-118, ...REST, 2.5), elbow: [-0.4, 1, 0.3], palm: [-REST[0], -REST[1], -REST[2]], fingers: [-1, -0.15, 0], grip: [0.13, 0.13, 0.14, 0.16, 0.8, 30, 4, 4] };
export const POSES: Record<string, Pose> = {
  // (it is his: one hand laid on it, the other in his side, his weight on the leg beside it)
  proud: at({ px: -8, py: 2, list: 11, side: -10, turn: 6, tip: 3, lean: -6 }, OWN, { at: [46, -20, 7], on: 'hips', elbow: [1, 0.2, -0.55], palm: [0.1, 0.55, -1], fingers: [-0.86, 0.5, 0.2], grip: 'fist' }),
  // (his back against it, his heels dug in, both legs driving; one hand flat on it behind him, the other braced on his knee)
  heave: at({ px: 20, py: 27, face: 62, tip: -30, lean: -46, turn: -6, list: 0, side: 0, kn0: 2, kn1: 6 }, { on: 'world', at: onPearl(-118, 0.58, 0.04, 0.8, 5), elbow: [-0.5, -0.8, 0.9], palm: [-0.58, -0.04, -0.8], fingers: [-0.35, 0.95, 0.2], grip: [0.02, 0, 0.02, 0.06, 1.5, 62, 4, 2] }, { on: 'world', at: [54, 150, -14], elbow: [0.6, -1, -0.3], palm: [-0.3, 1, 0], fingers: [1, 0.5, 0.3], grip: [0.3, 0.32, 0.36, 0.4, 0.8, 50, 14, 12] }),
  // (flat on his back, one knee up, the other leg just fallen; his arms where they dropped)
  lie: at({ px: 48, py: 66, pz: 6, face: 66, tip: -84, lean: -82, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, { on: 'world', at: [10, 209, 70], elbow: [-1, 0.5, 0.6], palm: [-0.1, -1, 0.35], fingers: [0.7, 0.1, 0.8], grip: 'soft' }, { on: 'world', at: [39, 167, -24], elbow: [1, 0.6, -0.8], palm: [0, 1, 0.3], fingers: [-1, 0.15, 0.35], grip: 'soft' }),
};
{ const X = 0, o = { px: X + 4, py: -2 * R + 6, pz: DEEP, face: -64, lean: 14, tip: 6, turn: 12, list: -4, side: 6 };
  POSES.run = legs(at(o, { at: [-50, -34, 24], elbow: [-1, 0.6, -0.4], palm: [0.2, 0.6, 1], fingers: [-0.8, -0.8, 0.2], grip: 'open' }, { at: [72, -20, -26], elbow: [0.4, 1, -0.6], palm: [0.3, 0.8, 0.6], fingers: [1, -0.4, -0.2], grip: 'open' }), undefined, { at: [X + 38, 0, DEEP + 14], toes: [0.05, 1, 0.1], sole: [1, -0.1, 0] });
  // (belly and cheek on it, both arms as far round it as they go, his legs hanging down behind)
  const h = { px: X + 26, py: 33 - 130, pz: -72, face: -37, tip: 80, lean: 92, turn: 0, list: 6, side: 0 };
  POSES.hug = legs(at(h, { on: 'world', at: onPearl(X, -0.8, -0.6, 0.12, 4), elbow: [-0.6, -0.6, 0.6], palm: [0.8, 0.6, -0.1], fingers: [-0.45, 0.8, 0.3], grip: 'open' }, { on: 'world', at: onPearl(X, 0.56, -0.5, 0.66, 4), elbow: [1, -0.5, 0.2], palm: [-0.56, 0.5, -0.66], fingers: [0.2, 0.9, 0.5], grip: 'open' }), { at: [X + 78, 52, -108], toes: [0.6, 0.5, -0.6], sole: [0.5, -0.8, -0.2] }, { at: [X + 92, 74, -86], toes: [0.8, 0.6, -0.3], sole: [0.6, -0.8, 0] }); }
// ---------- the pearl's way: it weighs more than he does, so it starts late, gives slowly, and rolls back out of its dish
/** He jumps as it comes and lands on it. */
const JUMP: Hop = { at: CROUCH, down: 0.19, deep: 32, toes: 58, air: 0.58, high: 192, rise: 2 * R, tuck: 0.9, land: 12, first: 0, spring: 2 }, { off: OFF, on: ON } = hopTimes(JUMP), STOP = ON + 1.66, FREE = STOP + 0.76, DOWN = FREE + 0.74, DOWNIN = 0.5;
/** [when, how far along the floor, how fast]: between two of them a smooth way that has both ends' speed. The first try does nothing; the second gives late; then it comes back by itself, faster and faster. */
const FAR = 2 * Math.PI * R - 118, WAY: V3[] = [[0, -118, 0], [1.62, -118, 0], [1.84, -119.4, 0], [2.06, -117.6, 0], [2.24, -118, 0], [2.86, -118, 0], [3.14, -120.5, 0], [3.3, -119.6, 0], [GIVE, -128, 90], [GIVE + 0.18, -156, 260], [GIVE + 0.84, -286, 0], [GIVE + 0.9, -286, 0], [KNOCK, -232, 165], [KNOCK + 0.12, -220, 60], [OFF, -96, 262], [ON, 64, 288], [ON + 0.85, FAR - 110, 262], [STOP, FAR + 3, 0], [STOP + 0.25, FAR - 5, 0], [STOP + 0.51, FAR - 1, 0], [FREE, FAR + 3, 0], [FREE + 0.3, FAR - 3, 0], [FREE + 0.58, FAR - 1, 0], [FREE + 0.88, FAR - 5, 0], [FREE + 1.18, FAR, 0], [LOOP, FAR, 0]];
const along = (W: V3[], t: number): number => { let k = 0; while (k < W.length - 2 && t > W[k + 1][0]) k++; const [a, x, v] = W[k], [b, y, w] = W[k + 1], h = b - a, u = Math.max(0, Math.min(1, (t - a) / h)), q = u * u * (3 - 2 * u); return x + (y - x) * q + h * v * u * (1 - u) ** 2 - h * w * u * u * (1 - u); };
const rolled = (t: number): number => along(WAY, t);
/** We go along with him while he runs, so it ends where it began: where the pearl is in the picture. */
const SEEN: V3[] = [[ON, 64, 288], [ON + 0.26, 98, 0], [STOP, 20, -110], [DOWN - 0.1, -118, 0], [LOOP, -118, 0]], XS = (t: number) => (t < ON ? rolled(t) : along(SEEN, t));
/** The camera steps back as he falls, so all of him lying down is in the picture, and comes near again at the end. */
const cam = (t: number) => ({ zoom: 1 - 0.23 * soft((t - GIVE - 0.06) / 0.74) * (1 - soft((t - DOWN + 0.31) / 0.9)), about: [-60, 240] as [number, number] });
/** How much of him it carries (0 on the floor, 1 on top); he slides down again. */
const aboard = (t: number) => (t < OFF ? 0 : t < ON ? (t - OFF) / JUMP.air : 1 - arrive((t - DOWN) / DOWNIN, 'soft'));
/** (what comes down on it stays behind at first, then is carried along) */
const under = (t: number) => (t < ON ? XS(ON) : XS(t) - 288 * (t - ON) * Math.exp((ON - t) / 0.09));

// ---------- his feet: on the floor by a plan; on the pearl each one is carried back by it and steps forward again
const PLAN: Plan = { feet: [[-19, 6, -34], [21, -6, 22]], open: 0, loop: LOOP, hops: [JUMP], steps: [
  { i: 0, up: 0.8, down: 1, x: 36, z: 14, yaw: 46 }, { i: 1, up: 1.02, down: 1.18, x: 14, z: -34, yaw: 74, roll: 12 }, { i: 0, up: 1.24, down: 1.44, x: 72, z: 22, yaw: 68, keep: -24 },
  // (now in earnest: one foot far out before him on its heel, the other well back under him)
  { i: 1, up: 2.5, down: 2.66, x: -8, z: -36, yaw: 72, push: 0.06, roll: 12 }, { i: 0, up: 2.64, down: 2.84, x: 82, z: 26, yaw: 68, keep: -30, push: 0.02 }, { i: 0, up: GIVE - 0.01, down: GIVE + 0.18, x: 95, z: 26, yaw: 68, slide: true }, { i: 1, up: GIVE - 0.04, down: GIVE + 0.17, x: 70, z: -30, yaw: 74, slide: true },
  // (while he lies his legs are his own to place; these are where they come down again)
  { i: 0, up: GIVE + 0.36, down: GIVE + 0.46, x: 106, z: 24, yaw: 78 }, { i: 1, up: GIVE + 0.36, down: GIVE + 0.46, x: 156, z: -16, yaw: 74, keep: -62 }, { i: 0, up: KNOCK + 0.24, down: KNOCK + 0.34, x: 90, z: 22, yaw: 70 }, { i: 1, up: KNOCK + 0.24, down: KNOCK + 0.34, x: 106, z: -20, yaw: 76 },
  { i: 0, up: OFF + 0.01, down: ON - 0.02, x: 90, z: 22, yaw: -78, push: 0.01 }, { i: 1, up: OFF + 0.01, down: ON - 0.02, x: 106, z: -20, yaw: -80, push: 0.01 }, { i: 0, up: FREE + 0.28, down: FREE + 0.38, x: -19, z: 6, yaw: -34 }, { i: 1, up: FREE + 0.28, down: FREE + 0.38, x: 21, z: -6, yaw: 22 }],
  // (in the air each foot turns from the floor it left to the place on the pearl it is going to)
  over: (t, i, f) => { if (t < OFF + 0.15 || t > FREE + 0.3) return f; const q = upon(t, i), k = soft((t - OFF - 0.15) / 0.24); return k >= 1 ? q : { ...q, x: mix(f.x, q.x, k), z: mix(f.z, q.z, k), yaw: mix(f.yaw, q.yaw, k), up: mix(f.up ?? 0, q.up ?? 0, k), pitch: mix(f.pitch ?? 0, q.pitch ?? 0, k) }; } };
/** How far it turns under him from one step to the next; each step's beginning (it comes slower as the pearl does). */
const STRIDE = 52, STEPS: number[] = [ON - 0.06]; for (let t = ON, d = rolled(ON); t < STOP - 0.07; t += 1 / 240) if (rolled(t) >= d + STRIDE * ([0, 0.75, 0.9][STEPS.length] ?? 1)) { d = rolled(t); STEPS.push(t); }
/** Which foot a step lifts (he comes down on his right one, his left is already on its way forward). */
const lifts = (k: number) => (k % 2 ? 0 : 1);
/** Where a foot is on the pearl: carried back with it from where it came down, then lifted over and put down before him. */
function upon(t: number, i: 0 | 1): Foot {
  const z = DEEP + (i ? 11 : -9), yaw = i ? -76 : -82, on = (x: number, more: Partial<Foot> = {}): Foot => ({ x: XS(t) + x, z, yaw, roll: 0, air: 0, on: 1, ...topAt(0, x, z, yaw), mark: R * Math.asin(x / R) - rolled(t), ...more }), carried = (x: number, from: number, till = t) => R * Math.sin(Math.asin(x / R) + (rolled(till) - rolled(from)) / R), pace = (q: number) => (rolled(q + 0.01) - rolled(q - 0.01)) / 0.02;
  let at = i ? 4 : -15, since = i ? ON - 0.06 : ON, ball = 0;
  for (const [k, up] of STEPS.entries()) if (lifts(k) === i && t >= up) {
    const next = STEPS[k + 1] ?? up + 0.3, down = up + (next - up) * 0.98, last = k >= STEPS.length - 2, to = last ? (i ? 12 : -12) : k ? (i ? -17 : -23) : -12;
    // (it leaves the pearl as fast as that carries it, swings round behind him and comes down already drawing back)
    if (t < down) {
      const T = down - up, u = Math.max(0, (t - up) / T), was = carried(at, since, up), [a, b] = [pace(up) * T, pace(down) * T], x = was * (2 * u ** 3 - 3 * u * u + 1) + a * (u ** 3 - 2 * u * u + u) + to * (3 * u * u - 2 * u ** 3) + b * (u ** 3 - u * u), high = (last ? 14 : 25) * mix(0.55, 1, soft((up - ON) / 0.4));
      return on(x, { on: 0.02, air: high * 16 * (u * (1 - u)) ** 2, roll: mix(58, k ? -8 : 15, soft((u - 0.1) / 0.8)) });
    }
    at = to; since = down; ball = k ? 0 : 15; // (out of the jump the second foot too comes down on its ball)
  }
  const lift = STEPS.find((q, k) => lifts(k) === i && q > t); return on(t < since ? at : carried(at, since), { roll: ball * (1 - soft((t - since) / 0.1)) + (lift ? 58 * soft((t - lift + 0.08) / 0.08) : 0) });
}
/** Where it lies on it: at the first try, at the second. */
const n3 = (k: number): V3 => [mix(0.58, 0.64, k), mix(0.04, 0.32, k), mix(0.8, 0.7, k)];
/** His near hand stays on it while he pushes, and while he slides down beside it. */
const pinned = (t: number): [Hold?, Hold?] => {
  // (it gives: the hand that was on it drops to the floor behind him, takes the first of the fall, and turns over beside him)
  if (t > GIVE && t < GIVE + 0.96) {
    const u = soft((t - GIVE) / 0.26), w = soft((t - GIVE - 0.34) / 0.24), way = (a: V3, b: V3, c: V3, by = 0): V3 => [0, 1, 2].map((k) => mix(mix(a[k], b[k], u), c[k], w) + (k ? 0 : by * Math.sin(Math.PI * w))) as V3;
    return [{ on: 'world', at: way(onPearl(XS(GIVE), ...n3(1), 5), [-52, 199, 42], [24, 209, 70]), elbow: way([-0.5, -0.8, 0.9], [-0.9, -0.5, 0.7], [-1, 0.5, 0.6]), palm: way([-0.64, -0.32, -0.7], [0, 1, -0.1], [-0.1, -1, 0.35], 0.9), fingers: way([-0.35, 0.95, 0.2], [-0.9, 0.1, 0.5], [0.7, 0.1, 0.8]) }];
  }
  // (for the great push it takes a new hold, lower down)
  if (t > 1 && t <= GIVE) { const k = soft((t - 2.56) / 0.26), a = n3(k); return [{ on: 'world', at: onPearl(XS(t), ...a, 5 + 14 * k * (1 - k) * 4), elbow: [-0.5, -0.8, 0.9], palm: [-a[0], -a[1], -a[2]], fingers: [-0.35, 0.95, 0.2] }]; }
  return []; };
const body = new Body3(PLAN, pinned);
/** The rope: tied at his left side, its two ends hang over his skirt and his thighs by their own weight. */
const KNOT = 104, TIED: V3 = [Math.sin((KNOT * Math.PI) / 180) * 32, 9, Math.cos((KNOT * Math.PI) / 180) * 25 + 2];
const ENDS = [[-3, 2], [3.5, 3]].map(([dx, joints], i) => new Dangle({ bones: Array.from({ length: joints }, (_, j) => `end${i}${j}`), long: 7.5, from: 'belly', at: [TIED[0] + dx * 0.4, TIED[1], TIED[2] - dx], r: 2.8, round: [{ bone: 'th0', r: 17, long: 34 }, { bone: 'th1', r: 17, long: 34 }, { bone: 'hips', wide: 34, deep: 27, y: [-16, 14] }, { bone: 'belly', wide: 34, deep: 26.5, y: [-12, 14] }], calm: 0.3 + 0.08 * i }));

/** The sand: under the heels that slip, where he sits down hard, where he jumps off and where he comes down from it. */
const dust = new Dust('dust', [{ at: GIVE - 0.02, x: 104, y: 212, wide: 34, high: 8, size: 1.1, long: 0.34, to: 1 }, { at: GIVE + 0.32, x: 50, y: 212, wide: 124, high: 24, size: 2.5, long: 0.62 }, { at: OFF, x: 100, y: 212, wide: 84, high: 10, size: 2, long: 0.45 }, { at: DOWN + 0.42, x: 0, y: 214, wide: 54, high: 6, size: 1.2, long: 0.36 }]);

// ---------- the acting
/** A pose on the pearl, its hips counted from the pearl's top. */
const top = (o: Pose): Pose => ({ ...o, py: (o.py as number) + 2 * R });
const HOME = { ...base, cheek: 0, ...POSES.proud, ok0: 0, ok1: 0, hy: 0, hr: 0, hh: 0, hp: 0, hx: 0 }, HEAVE = { hy: 46, hr: -4, hp: 12, hx: 2, hh: -8 };
const M = moves(), S = 'soft' as const, P = 'pop' as const, all = (at: number, dt: number, to: Pose, feel: 'soft' | 'pop' | 'snap' | 'drift' = S) => ({ at, in: dt, feel, to });
const BEATS: Play['beats'] = [
  // (he pats it: his)
  all(0.1, 0.16, { ...armsOf(M.pat, 0), hr: -4, hy: -14, hp: 4 }), all(0.27, 0.13, { ...armsOf(POSES.proud, 0), hp: 8 }, P), all(0.5, 0.2, { hy: 0, hr: 0, hp: 0 }),
  // (an idea: his eyes and head go first, then he turns his back to it)
  all(0.68, 0.2, { hy: 32, hr: 4 }), all(0.74, 0.34, trunkOf(M.turn)), all(0.78, 0.34, armsOf(M.turn)), all(1.08, 0.36, trunkOf(M.lean)), all(1.1, 0.3, { hy: 46, hr: 0, hx: 1, hh: -3 }), all(1.12, 0.32, { ...armsOf(M.lean), hold0: 1 }),
  // (a first try, only his shoulders and half his legs: nothing)
  all(1.46, 0.16, { ...M.dip, hp: 16, hr: 3, hh: 0 }), all(1.62, 0.2, { ...M.nudge, hy: 46, hr: -3, hp: 6 }), all(1.98, 0.3, { ...M.puzzled, ...armsOf(M.puzzled) }), all(1.96, 0.26, { hy: -24, hr: -9, hp: 6, hh: 0 }), all(2.26, 0.16, { hr: -3, hp: 10 }),
  // (then in earnest: his legs set wide, a breath, and all he has, slowly more and more, until it gives and there is nothing behind him any more)
  all(2.48, 0.38, { ...M.deep, hy: 46, hp: 26, hr: 5, hh: 2 }), all(2.84, 0.34, { ...M.heave, hy: 46, hr: 0, hp: 18, hx: 2, hh: -4 }), all(3.16, 0.46, { ...M.most, ...HEAVE }),
  all(GIVE + 0.58, 0.12, { hold0: 0 }), all(GIVE + 0.02, 0.36, without(trunkOf(M.fall), 'py')), all(GIVE - 0.03, 0.28, { py: 50 }), all(GIVE - 0.2, 0.14, grip(1, 'open')), all(GIVE + 0.01, 0.2, armsOf(M.flail, 1)), all(GIVE + 0.18, 0.16, armsOf(POSES.lie, 0)), all(GIVE + 0.06, 0.24, { hy: 48, hr: -34, hp: -8 }),
  // (seat, back, head; his legs go on up and drop, one after the other)
  all(GIVE + 0.28, 0.2, { ...trunkOf(POSES.lie), px: 62, hx: -4 }), all(GIVE + 0.32, 0.2, { hy: 50, hr: -90, hh: -13, hp: 0 }), ...freed(GIVE + 0.14, 0.3, M.legsup), all(GIVE + 0.34, 0.18, armsOf(POSES.lie, 1), P), all(GIVE + 0.56, 0.12, { hh: -18 }), all(GIVE + 0.68, 0.12, { hh: -12.5 }), all(GIVE + 0.62, 0.22, { ok0: 0 }), all(GIVE + 0.7, 0.24, { ok1: 0 }),
  // (it is back and knocks at his cap: his head is pushed onto his chest, he looks up past his own brow, and is on his feet)
  all(KNOCK - 0.01, 0.09, { hr: -78, hh: -17, hx: 6, px: 66 }), all(KNOCK + 0.09, 0.12, { hr: -88, hh: -15, hx: 2 }), all(KNOCK + 0.17, 0.14, { hr: -96, hh: -17, hp: -6 }), ...freed(KNOCK + 0.16, 0.24, M.tuck), all(KNOCK + 0.19, 0.2, { ...trunkOf(M.tuck), hh: -18 }), all(KNOCK + 0.16, 0.24, armsOf(M.tuck)),
  // (chin first; his legs come down as his back comes up, and his arms thrown forward carry his weight over his feet)
  all(KNOCK + 0.34, 0.24, { hr: -30, hh: -12, hp: 10, hy: 46 }), all(KNOCK + 0.36, 0.24, trunkOf(M.sit)), all(KNOCK + 0.34, 0.22, armsOf(M.sit)), all(KNOCK + 0.36, 0.2, { ok0: 0, ok1: 0 }), all(KNOCK + 0.56, 0.26, trunkOf(M.squat)), all(KNOCK + 0.58, 0.26, { hr: 10, hy: 40, hx: 0, hp: 14, hh: 0 }), all(KNOCK + 0.62, 0.24, armsOf(M.squat)),
  all(OFF - 0.16, 0.3, armsOf(M.fly)), all(OFF - 0.1, 0.27, { ...trunkOf(M.fly), hp: -8, hr: -4 }), all(OFF + 0.08, 0.26, { hy: -12 }), all(OFF + 0.18, 0.24, M.over), all(ON - 0.3, 0.3, trunkOf(M.reach)), all(ON - 0.3, 0.28, armsOf(M.reach)), all(ON - 0.16, 0.18, { hy: -30, hp: 8, hr: 0 }), all(ON - 0.02, 0.22, { ...M.land, hp: 20, hr: 2 }),
  // (his legs run by themselves; above them he fights for his balance)
  ...STEPS.slice(1, -1).flatMap((t, n) => { const k = n + 1, dt = Math.min(0.3, (STEPS[k + 1] - t) * 1.15), late = t > ON + 0.95; return late ? [] : [all(t + 0.01, dt, { ...M.runs[n % 4], hy: -30, hr: [-9, 6, -11, 8][n % 4], hp: 9 })]; }), all(ON + 1.02, 0.34, { ...M.got, hy: -14, hr: 5, hp: -4 }),
  all(STOP - 0.07, 0.26, { ...M.back, hy: -20, hr: 10, hp: -6 }), all(STOP + 0.19, 0.22, { ...M.forth, hy: -30, hr: -12, hp: 10 }), all(STOP + 0.31, 0.3, { ...armsOf(M.reachdown) }), all(STOP + 0.49, 0.24, { ...trunkOf(M.reachdown), hr: -26, hy: -26, hp: 10, hh: 2 }),
  // (his feet slip out behind him first, then he drops)
  ...freed(FREE - 0.06, 0.17, M.kicked), all(FREE + 0.03, 0.25, { ...trunkOf(M.hug), ...armsOf(M.hug) }, P), all(FREE + 0.06, 0.26, { hy: -20, hr: -78, hh: 11, hx: 20, hp: 0 }), all(FREE + 0.2, 0.12, { cheek: 1 }), all(FREE + 0.42, 0.2, { hr: -72 }), all(FREE + 0.6, 0.18, { hr: -78 }),
  // (down its side, toes first, and he stands there as if nothing had been)
  all(DOWN - 0.12, 0.2, { cheek: 0, hr: -40, hy: -16, hh: 0, hx: 6 }), all(DOWN, DOWNIN, { ...trunkOf(M.slid), hr: -6, hy: -8, hx: 0 }), all(DOWN, 0.4, armsOf(M.slid)), all(DOWN + 0.26, 0.2, { ok0: 0 }), all(DOWN + 0.36, 0.2, { ok1: 0 }),
  all(DOWN + 0.62, 0.36, trunkOf(HOME)), all(DOWN + 0.68, 0.34, armsOf(HOME), P)];
/** A pose without one of its channels (that one has a beat of its own). */
function without(o: Pose, k: string): Pose { const q = { ...o }; delete q[k]; return q; }
/** A foot let go of the floor: its place in the air is set while the floor still has it, then he goes from the one to the other. */
function freed(t: number, dt: number, to: Pose): Play['beats'] { const { ok0, ok1, ...place } = legsOf(to); return [all(t - 0.03, 0.01, place), all(t, dt, { ok0, ok1 })]; }
/** The poses between the great ones. */
function moves() {
  const N = (n: V3, X = -118): Put => ({ on: 'world', at: onPearl(X, ...n, 5), elbow: [-0.5, -0.8, 0.9], palm: [-n[0], -n[1], -n[2]], fingers: [-0.35, 0.95, 0.2], grip: [0.02, 0, 0.02, 0.06, 1.5, 62, 4, 2] }), push = N(n3(0)), low = N(n3(1));
  const knee = (x: number, y: number): Put => ({ on: 'world', at: [x, y, -14], elbow: [0.6, -1, -0.3], palm: [-0.3, 1, 0], fingers: [1, 0.5, 0.3], grip: [0.3, 0.32, 0.36, 0.4, 0.8, 50, 14, 12] });
  const wide = (o: Pose, a: V3, b: V3): Pose => at(o, { at: a, elbow: [-0.7, 1, -0.3], palm: [0.6, 0.2, 0.7], fingers: [-0.3, -1, 0.2], grip: 'open' }, { at: b, elbow: [0.7, 1, -0.3], palm: [-0.6, 0.2, 0.7], fingers: [0.3, -1, 0.2], grip: 'open' });
  const X = 0, run = (o: Pose, a: V3, b: V3): Pose => top(at({ px: X + 4, py: -2 * R + 6, pz: DEEP, face: -64, lean: 14, tip: 6, turn: 0, list: 0, side: 0, ...o }, { at: a, elbow: [-1, 0.6, -0.4], palm: [0.2, 0.6, 1], fingers: [-0.8, -0.8, 0.2], grip: 'open' }, { at: b, elbow: [0.6, 1, -0.6], palm: [0.3, 0.8, 0.6], fingers: [1, -0.4, -0.2], grip: 'open' }));
  const tuck = { px: 60, py: 62, pz: 6, face: 66, tip: -112, lean: -74, turn: 0, list: 0, side: 0 }, up = { px: 60, py: 60, pz: 6, face: 66, tip: -100, lean: -84, turn: -2, list: 0, side: 0 }, squat = { px: 86, py: 5, pz: 0, face: 64, tip: 8, lean: 30, turn: 0, list: 0, side: 0, kn0: 6, kn1: 6 }, slid = { px: -4, py: 17, pz: -4, face: -26, tip: 13, lean: 12, turn: 2, list: 5, side: -7, kn0: 0, kn1: 0 };
  const fold: Put = { at: [30, 34, 34], elbow: [0.6, 1, 0], palm: [-1, 0.2, 0.2], fingers: [0.2, -0.2, 1], grip: 'half' };
  return {
    pat: at(POSES.proud, { on: 'world', at: onPearl(-118, 0.3, -0.9, 0.36, 24), elbow: [-0.4, 1, 0.3], palm: [-0.1, 0.95, -0.2], fingers: [-0.9, -0.5, 0], grip: 'open' }),
    turn: at({ px: 10, py: 5, pz: 0, face: 34, tip: 4, lean: 2, turn: 14, list: -4, side: 2, kn0: 0, kn1: 0 }, { at: [-56, 26, -16], elbow: [-0.8, 0.4, -0.8], palm: [0.6, 0.2, -1], fingers: [-0.4, 1, -0.2], grip: 'ease' }, { at: [50, 28, 12], elbow: [0.8, 0.5, -0.6], palm: [-1, 0.1, -0.1], fingers: [0.1, 1, 0.4], grip: 'ease' }),
    dip: at({ px: 24, py: 24, pz: 0, face: 62, tip: -16, lean: -28, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(56, 144)),
    nudge: at({ px: 20, py: 19, pz: 0, face: 62, tip: -22, lean: -38, turn: -8, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(54, 144)),
    puzzled: at({ px: 21, py: 18, pz: 0, face: 52, tip: -14, lean: -26, turn: -10, list: 0, side: 0, kn0: 2, kn1: 6 }, push, { at: [58, 34, 34], elbow: [0.9, 0.5, -0.5], palm: [0, -1, 0.5], fingers: [0.9, 0, 0.6], grip: 'open' }),
    lean: at({ px: 24, py: 18, pz: 0, face: 62, tip: -16, lean: -30, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(58, 142)),
    deep: at({ px: 24, py: 28, pz: 0, face: 62, tip: -16, lean: -24, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, low, knee(64, 148)),
    heave: at({ px: 26, py: 23, pz: 0, face: 62, tip: -28, lean: -42, turn: -6, list: 0, side: 0, kn0: 2, kn1: 6 }, low, knee(62, 146)),
    most: at({ px: 31, py: 25, pz: 0, face: 62, tip: -40, lean: -58, turn: -8, list: 0, side: 0, kn0: 2, kn1: 6 }, low, knee(64, 146)),
    fall: at({ px: 38, py: 50, pz: 4, face: 64, tip: -50, lean: -64, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }),
    flail: at({ px: 44, py: 48, pz: 4, face: 64, tip: -54, lean: -66 }, { on: 'world', at: [-20, 176, 44], elbow: [-0.6, -0.6, 1], palm: [-0.3, 1, 0], fingers: [-1, 0.2, 0.3], grip: 'open' }, { at: [54, -26, 40], elbow: [0.7, 1, -0.3], palm: [-0.6, 0.2, 0.7], fingers: [0.3, -1, 0.2], grip: 'open' }),
    legsup: legs(up, { at: [98, 134, 26], toes: [0.35, -1, 0.1], sole: [1, 0.3, 0] }, { at: [112, 152, -16], toes: [0.7, -0.8, -0.1], sole: [1, 0.7, 0] }),
    tuck: legs(at(tuck, { at: [-28, 40, 40], elbow: [-0.8, 0.6, -0.2], palm: [1, 0, 0.2], fingers: [0.1, 0.2, 1], grip: 'half' }, fold), { at: [78, 136, 24], toes: [0.5, -1, 0], sole: [1, 0.4, 0] }, { at: [88, 142, -14], toes: [0.6, -0.9, 0], sole: [1, 0.5, 0] }),
    sit: at({ px: 66, py: 60, pz: 4, face: 66, tip: -34, lean: 2, turn: 0, list: 0, side: 0, kn0: 4, kn1: 4 }, { at: [-40, 6, 60], elbow: [-0.7, 1, 0], palm: [0.3, 1, 0], fingers: [0.1, -0.1, 1], grip: 'open' }, { at: [40, -4, 60], elbow: [0.7, 1, 0], palm: [-0.3, 1, 0], fingers: [-0.1, -0.1, 1], grip: 'open' }),
    squat: at(squat, { at: [-52, 26, -34], elbow: [-0.6, -0.2, -1], palm: [0.6, 0.3, 0.6], fingers: [-0.1, 1, -0.6], grip: 'half' }, { at: [52, 26, -34], elbow: [0.6, -0.2, -1], palm: [-0.6, 0.3, 0.6], fingers: [0.1, 1, -0.6], grip: 'half' }),
    fly: wide({ px: 84, py: 8, pz: -8, face: 40, tip: 2, lean: -8, turn: -8, list: 0, side: 0, kn0: 0, kn1: 0 }, [-84, -4, -24], [80, -58, 4]),
    over: top({ ...wide({ px: 4, py: -2 * R + 9, pz: DEEP * 0.7, face: -8, tip: 10, lean: 12, turn: -14, list: 6, side: 8 }, [-86, -30, 12], [88, -16, -14]) }),
    reach: top(wide({ px: 4, py: -2 * R + 12, pz: DEEP, face: -58, tip: 4, lean: 6, turn: 0, list: 0, side: 0 }, [-84, -16, 16], [72, -14, -42])),
    land: run({ py: -2 * R + 12, lean: 26, tip: 18 }, [-58, 6, 30], [66, -4, 0]),
    // (it carries him away from where he looks, so he lies against it; each step throws him another way, and his arms the other)
    // (his far arm works before him, the near one behind his back, never two alike)
    runs: [run({ py: -2 * R + 12, px: X - 8, lean: 40, tip: 8, list: -6, side: 8, turn: 14 }, [-34, -52, 58], [62, 34, -50]), run({ py: -2 * R + 7, px: X - 6, lean: 31, tip: 6, list: 6, side: -9, turn: -8 }, [-56, 22, 46], [60, -30, -64]),
      run({ py: -2 * R + 13, px: X - 9, lean: 44, tip: 10, list: -6, side: 5, turn: 10 }, [-60, -66, 14], [68, 4, -56]), run({ py: -2 * R + 7, px: X - 5, lean: 27, tip: 5, list: 7, side: -11, turn: -8 }, [-44, 44, 48], [62, -48, -60])],
    // (and now he believes he has it)
    got: run({ py: -2 * R + 6, px: X, lean: -4, tip: 0, list: 3, side: -3, turn: 2, face: -46 }, [-80, 18, 20], [78, -26, 2]),
    back: run({ px: 7, py: -2 * R + 6, lean: -16, tip: -8, turn: 8, face: -58 }, [-56, -56, 34], [74, -44, -30]), forth: run({ px: -1, py: -2 * R + 10, lean: 30, tip: 14, turn: -8, face: -58 }, [-62, 8, 26], [66, -6, -34]),
    reachdown: top(at({ px: 8, py: -2 * R + 31, pz: DEEP - 8, face: -46, tip: 39, lean: 66, turn: 0, list: 2, side: 0 }, { on: 'world', at: onPearl(X, -0.72, -0.66, 0.2, 6), elbow: [-0.8, -0.4, 0.5], palm: [0.7, 0.66, -0.2], fingers: [-0.6, 0.8, 0.3], grip: 'open' }, { on: 'world', at: onPearl(X, 0.3, -0.7, 0.6, 6), elbow: [1, -0.3, 0.3], palm: [-0.3, 0.7, -0.6], fingers: [-0.3, 0.8, 0.6], grip: 'open' })),
    hug: top(POSES.hug), kicked: legs({ px: X + 8, py: -2 * R + 32, pz: DEEP - 8, face: -46, tip: 44, lean: 66 }, { at: [X + 34, 36, DEEP - 26], toes: [0.7, 0.7, -0.5], sole: [0.5, -0.8, -0.2] }, { at: [X + 50, 42, DEEP - 4], toes: [0.8, 0.6, -0.3], sole: [0.6, -0.8, 0] }),
    slid: at(slid, OWN, { at: [68, 14, 4], elbow: [0.8, 0.6, -0.8], palm: [-0.3, 0.9, 0.2], fingers: [0.9, 0.3, 0.3], grip: 'open' }),
  };
}
export const pearldiver4: Costume = {
  id: 'pearldiver4', who: { body: 0, skin: 4, hair: 1, beard: 2 }, stance: STANCE, heads: [-32, 0, 60], swaps: [-16, 30], solid: true, real: body,
  own: () => ({ ...Body3.own(), ...ENDS[0].own(), ...ENDS[1].own(), ...dust.own(), pearlB: { on: 'world', at: PC }, swirlB: { on: 'world', at: PC }, touchB: { on: 'world', at: [PC[0], PC[1] - R, 0] } }),
  body(f, F, k) {
    const c = new Clay(F, PAINT), s0 = c.joint(), s1 = c.joint(), h0 = c.joint(), h1 = c.joint(), RIBS: V3 = [37.5, 25, 27.5], BELLY: V3 = [33, 16.5, 25.6];
    const hips = c.lump('hips', [c.hull('linen', c.egg('hips', [0, -7, 0], [31, 11, 18]), c.egg('hips', [-16, 4, 0], [17, 13, 19], h0), c.egg('hips', [16, 4, 0], [17, 13, 19], h1))], { a: 0.14 });
    const legs = ([0, 1] as const).map((i) => rolledLeg(c, i, { cloth: 'linen', roll: 'wetroll', wet: 'wet', weave: 'thread', a: 0.28, skin: 'skin', hollow: 'hollow', line: 'nick', nail: 'nail', fold: 'crease', inside: 'dark', hips, at: i ? h1 : h0 }));
    const ribs = c.egg('ribs', [0, -2, 0], RIBS), belly = c.egg('belly', [0, 1, 1], BELLY), sh = [0, 1].map((i) => c.ball(`sh${i}`, [i ? -2 : 2, 1, 0], 13.8, i ? s1 : s0)), throat = c.egg('ribs', [0, -19, 0], [18, 6, 15]);
    // (his tunic below the rope lies on both thighs and goes with them, one skirt with a lighter hem under it)
    const skirt = (y: number, w: number, h: number) => { const top = c.egg('hem', [0, 1, 0], [32.5, 5, 25.8]), a = [0, 1].map((i) => c.egg([[`th${i}`, 0.72], ['hips', 0.28]], [i ? 1.5 : -1.5, y, 0.6], [17.6 + w, h, 19.4 + w])), m = c.egg([['th0', 0.35], ['th1', 0.35], ['hips', 0.3]], [0, y + 0.6, 1.4], [18, h, 20.4 + w]); const tie = c.egg('belly', [0, 8.6, 0], [31, 2.4, 24]); return [[tie, top, a[0], m], [tie, top, a[1], m]]; };
    // (below the rope it falls out of the same folds)
    const under = [[-52, 6, 9], [-14, -5, 7], [38, 6, 8], [84, -5, 9], [-104, 5, 9]].map(([q, lean, h]): Hull => { const a = (q * Math.PI) / 180, on = (d: number, y: number, w: number) => { const b = ((q + d) * Math.PI) / 180; return c.egg('hips', [Math.sin(b) * 30, y, Math.cos(b) * 24.5], [w, w, w]); }; return { ...c.hull('dip', on(0, -5, 3.2), on(lean, -5 + h, 0.5)), n: 12, mark: { out: [Math.sin(a), 0, Math.cos(a)] } }; });
    const over = legs.map((l) => l.thigh), low = c.lump('hem', skirt(-0.6, 0.6, 8).map((q) => c.hull('hem', ...q)), { a: 0.1, n: 40, round: over }), sk = c.lump('skirt', [...skirt(-3.6, 0.3, 8).map((q) => c.hull('navy', ...q)), ...under], { a: 0.12, n: 40, z: 0.02, round: [...over, low], ink: 0.9, soft: true });
    const dot3 = (x: number, y: number, r: number): number => c.egg('ribs', [x, y, RIBS[2] * Math.sqrt(1 - (x / RIBS[0]) ** 2 - (y / 40) ** 2) + 0.4], [r, r, r]);
    // (its folds: broad ones in its shade, each with one dark edge. The rope gathers it, so they stand on the rope all round; an arm he lifts pulls them up from it)
    const round3 = (bone: string, r: V3, q: number, y: number, w: number, h = w): number => { const a = (q * Math.PI) / 180, k = 0.9 * Math.sqrt(Math.max(0.2, 1 - (y / (r[1] * 2.4)) ** 2)); return c.egg(bone, [Math.sin(a) * r[0] * k, y, Math.cos(a) * r[2] * k], [w, h, w]); };
    const drawnTo = (tone: string, bone: string, r: V3, by: string | undefined, ...at: [q: number, y: number, w: number][]): Hull[] => at.slice(1).map((b, k) => { const a = at[k], q = (((at[0][0] + at[at.length - 1][0]) / 2) * Math.PI) / 180; return { ...c.hull(tone, round3(bone, r, ...a), round3(bone, r, ...b)), n: 12, mark: { out: [Math.sin(q), 0, Math.cos(q)] as V3, ...(by ? { by, grows: true } : {}) } }; });
    const gathers = ([[-64, 12, 10, 4.4], [-24, 17, -7, 3.4], [24, 16, 9, 3.8], [57, 23, -9, 4.6], [116, 18, 10, 4.4], [-118, 20, -8, 4], [172, 20, 9, 4.2]] as const).flatMap(([q, h, lean, w]) => [...drawnTo('dip', 'belly', BELLY, undefined, [q, 8, w], [q + lean * 0.4, 8 - h * 0.5, w * 0.7], [q + lean, 8 - h, 0.4]), ...drawnTo('fold', 'belly', BELLY, undefined, [q - w * 0.9, 8, 0.8], [q + lean * 0.7 - w * 0.4, 8 - h * 0.72, 0.4])]);
    const tugs = [0, 1].flatMap((i) => { const d = i ? 1 : -1, arc = (n: number, f: (k: number) => [number, number, number]) => Array.from({ length: n + 1 }, (_, k) => f(k / n)); return [...drawnTo('dip', 'ribs', RIBS, `tug${i}`, ...arc(6, (k) => [d * (92 - 66 * k), -9 + 21 * k ** 1.35, 0.4 + 9 * (k + 0.05) ** 0.5 * (1 - k) ** 1.2])), ...drawnTo('fold', 'ribs', RIBS, `tug${i}`, ...arc(6, (k) => [d * (90 - 58 * k), -10.5 + 19 * k ** 1.35, 0.25 + 2 * (k + 0.03) ** 0.5 * (1 - k)]))]; }), drawn = [...gathers, ...tugs];
    const tunic = c.lump('tunic', [c.hull('navy', ribs, belly), c.hull('navy', ribs, sh[0], throat), c.hull('navy', ribs, sh[1], throat), ...drawn, { ...c.hull('fold', dot3(0, -10, 0.9), dot3(0, 17, 0.9)), side: [0, 0, 1] as V3, from: 0.16, mark: { out: [0, 0, 1] as V3 } }, ...[0, 9.5].map((y) => ({ ...c.hull('button', dot3(3.6, y, 2.1)), side: [0, 0, 1] as V3, from: 0.26, mark: { out: [0, 0, 1] as V3 } }))], { a: 0.27, n: 44, wall: true });
    rope3(c, { rope: 'rope', strand: 'strand', bone: 'belly', ends: ENDS.map((q) => q.h.bones), long: 7.5, over: [sk, ...over], r: [30, 23.4], y: 9, round: [tunic, sk], back: [low, hips], knot: KNOT });
    c.lump('neck', [c.hull('skin', c.egg('ribs', [0, -20, 1], [13, 5, 12]), c.ball('ribs', [0, -32, 1], 12))], { z: 4 });
    c.lumps[hips].z = -40; const o = { skin: 'skin', fine: 'fine', sleeve: 'navy', inside: 'inside', cuff: 'hem', body: tunic, long: 24, whole: true }; arm(c, 0, { ...o, at: s0 }); arm(c, 1, { ...o, at: s1 });
    const ofArm = new Set(c.names.flatMap((q, i) => (/^(fore|palm|finger|thumb|handline)/.test(q) ? [i] : []))); c.names.forEach((q, i) => { if (/^(thigh|shin|foot|toe)/.test(q)) c.lumps[i].z = (c.lumps[i].z ?? 0) - (/^thigh/.test(q) ? 24 : 12); });
    const neck = { bone: F.bones.indexOf('ribs'), at: [0, -32, 0] as V3 }, NEAR = 18;
    return [...k.floor({ rx: 62, op: 0.12, foot: 26 }), { name: 'pshadow', svg: pearlShadow(), on: 'pearlB', cell: 60, placed: true }, { name: 'pearl', svg: pearlArt(), on: 'pearlB', cell: 60, placed: true }, { name: 'swirl', svg: swirlArt(), on: 'swirlB', cell: 60, placed: true }, { name: 'touch', svg: touch(), on: 'touchB', cell: 60, placed: true }, ...dust.behind(),
      c.form('body', { ...neck, to: NEAR, only: (l) => ofArm.has(l) }), HEAD, c.form('near', { ...neck, from: NEAR, only: (l) => ofArm.has(l) }), ...dust.before()];
  },
  head(f, v) {
    const shade = fill(shift(CAPL.outline(v, (t) => capEdge(t) - 10, capEdge), 2, 5), '#3A2E58', ' fill-opacity=".25"');
    return [{ name: 'face', svg: (q) => bareFace(f, v, q, shade), deep: nodDeep(v), on: 'head', cell: 6, morph: [...acting(mouthAt(v.deg)), { by: 'cheek', d: pressed }] }, { name: 'cap', svg: cap(v), deep: nodDeep(v), on: 'head', cell: 8 }];
  },
  play: {
    open: 0, loop: LOOP, base: HOME, beats: BEATS, breaths: 3,
    lag: { px: 0, py: 0, list: 0, tip: 0, lean: 0.02, side: 0.03, turn: 0.03, ...Object.fromEntries([0, 1].flatMap((i) => ([['sg', 0.03], ['ax', 0.04], ['ay', 0.04], ['az', 0.04], ['el', 0.075], ['fr', 0.1], ['wf', 0.11], ['wd', 0.11], ['k#1', 0.13], ['k#2', 0.14], ['k#3', 0.15], ['k#4', 0.16], ['sp', 0.14], ['to', 0.14], ['tp', 0.14], ['tk', 0.15]] as [string, number][]).map(([k, v]) => [k.includes('#') ? k.replace('#', `${i}`) : `${k}${i}`, v]))) },
    faces: {
      proud: { xp: 'happy', gaze: [0.1, 0] }, look: { xp: 'happy', gaze: [-0.9, 0.2] }, plan: { xp: 'happy', gaze: [0.9, 0] }, try: { xp: 'happy', gaze: [0.6, 0.1] }, huh: { xp: 'think', gaze: [-0.9, 0.35], act: { mouth: 'side' } }, can: { xp: 'happy', gaze: [-0.5, 0.2] }, set: { xp: 'think', gaze: [0.5, 0.3], act: { mouth: 'flat' } }, push: { xp: 'wow', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true, tight: 'hard' } } }, blow: { xp: 'wow', gaze: [0.3, 0.5], act: { mouth: 'blow' } },
      whoa: { xp: 'wow', gaze: [0.8, -0.3], act: { mouth: 'gasp' } }, oof: { xp: 'wow', gaze: [0, 0], act: { mouth: 'part', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true, tight: 'hard' } } }, rest: { xp: 'think', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } }, pant: { xp: 'wow', gaze: [0, 0], act: { mouth: 'part', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } }, hear: { xp: 'think', gaze: [0, -1], act: { mouth: 'side' } }, sees: { xp: 'wow', gaze: [0, -1], act: { mouth: 'gasp' } },
      go: { xp: 'wow', gaze: [0.2, -0.4], act: { mouth: 'grit' } }, down: { xp: 'wow', gaze: [-0.2, 1], act: { mouth: 'oh' } }, run: { xp: 'wow', gaze: [-0.5, 0.8], act: { mouth: 'grit' } }, sway: { xp: 'think', gaze: [-0.4, 0.7], act: { mouth: 'wobble' } }, bliss: { xp: 'think', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, low: [1, 1] } },
    },
    mood: [[0, 'proud'], [0.12, 'look'], [0.5, 'proud'], [0.66, 'plan'], [1.62, 'try'], [1.98, 'huh'], [2.5, 'set'], [2.9, 'push'], [GIVE + 0.06, 'whoa'], [GIVE + 0.4, 'oof'], [GIVE + 0.76, 'pant'], [GIVE + 1.1, 'rest'], [KNOCK + 0.06, 'hear'], [KNOCK + 0.18, 'sees'], [KNOCK + 0.4, 'go'], [OFF + 0.22, 'down'], [ON + 0.1, 'run'], [ON + 1.02, 'can'], [STOP - 0.07, 'sway'], [STOP + 0.57, 'push'], [FREE + 0.24, 'bliss'], [DOWN - 0.06, 'plan'], [DOWN + 0.2, 'proud']],
    play({ t, C }) {
      // (he goes with it: first pushed back and forth against it, later on top of it)
      const k = aboard(t); C.px += k * under(t) + (rolled(t) + 118) * soft((t - 1.6) / 0.1) * (1 - soft((t - GIVE + 0.02) / 0.12)); if (t >= ON) C.py -= 2 * R * k;
      // (out of breath: three quick ones that heave his whole chest)
      C.pant = 5 * soft((t - GIVE - 0.56) / 0.2) * (1 - soft((t - KNOCK + 0.1) / 0.2)) * (0.5 - 0.5 * Math.cos(((t - GIVE - 0.56) / 0.3) * 2 * Math.PI)) + 3.4 * soft((t - 2.5) / 0.3) * (1 - soft((t - 2.84) / 0.2));
      // (all he has: it builds up slowly, his thighs shake with it, then his back and his head)
      const strain = soft((t - 2.96) / 0.62) * (1 - soft((t - GIVE) / 0.05)), w = t * 74; C.py += strain * 0.75 * Math.sin(w); C.kn0 += strain * 2.4 * Math.sin(w + 0.7); C.kn1 += strain * 2.4 * Math.sin(w + 2.4); C.lean += strain * 1.1 * Math.sin(w - 0.6); C.hr += strain * 1.6 * Math.sin(w + 1.2);
    },
    own(q) {
      body.step(q); body.joints.side.forEach((s, i) => { q.p[`tug${i}`] = soft((s.raise - 56) / 26); }); ENDS.forEach((e) => e.step(q)); dust.step(q); const { t } = q, cx = XS(t); q.P.pearlB = mat(turned(0), [cx, PC[1], 0]); q.P.swirlB = mat(turned((rolled(t) + 118) / R * 180 / Math.PI), [cx, PC[1], 0]);
      // (his shade on it: under his feet, wider when he lies on it, small under his palm)
      const there = soft((t - ON + 0.1) / 0.1) * (1 - soft((t - DOWN) / 0.3)), palm = Math.max(1 - soft((t - 0.72) / 0.14), soft((t - DOWN - 0.34) / 0.14)) * (1 - soft((t - 0.1) / 0.1) * (1 - soft((t - 0.3) / 0.08))), wide = Math.max(0.001, there * mix(0.55, 1.5, soft((t - FREE) / 0.2)), palm * 0.42), slip = t < 1 || t > DOWN + 0.32 ? 0.2 : Math.max(-0.5, Math.min(0.5, (q.P.pelvis[9] - cx) / R * 0.6)), [c, s] = [Math.cos(slip), Math.sin(slip)], g = Math.min(1, wide);
      q.P.touchB = mat([c * wide, -s * g, 0, s * wide, c * g, 0, 0, 0, 1], [cx + s * R, PC[1] - c * R, 0]);
    },
  },
  poses: POSES, film: { bg: '86CFC6', at: [-75, 20], high: 456, cam },
};
