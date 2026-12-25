// Props for the everyday moments, drawn the costume way (turned solids, a line round them, one shade, the light from the
// top left) so they stand beside the character as one picture. Each takes his view and where it stands on his floor
// (standing body space: the floor is y 216).
import { Lathe, View, fill, line, mass, oval, poly, type P2, type P3, type Tone } from '../costume3d';
import { lit, turned } from './kit/stuff';

export const WOOD: Tone = { c: '#E3944C', sh: '#8C3A1E', op: 0.5, hi: '#FFC98C', back: '#BC6C3C', ink: '#5A2412' };
export const GOLD: Tone = { c: '#FFC83D', sh: '#B0601A', op: 0.5, hi: '#FFF1A8', back: '#E29A30', ink: '#6A3410' };
export const RED: Tone = { c: '#EE4F4A', sh: '#8E1A3A', op: 0.5, hi: '#FF9C8C', back: '#C43A48', ink: '#5C1026' };
export const PAD: Tone = { c: '#5E2C3C', sh: '#2A0E18', op: 0.5, hi: '#8A4A5C', ink: '#1E0812' };

/** Rows of a turned part moved to a place: [y, rx, rz] (y down from its own top). */
const at = (rows: [number, number, number][], [x, y, z]: P3, k: number) => new Lathe(rows.map(([r, a, b]) => [y + r * k, a * k, b * k, x, z]));
/** The way round a turned part that faces the viewer most at a height (degrees round its axis). */
function facing(L: Lathe, y: number, v: View): number { let best = 0, f = -2; for (let t = -180; t < 180; t += 3) { const q = L.face(t, y, v); if (q > f) { f = q; best = t; } } return best; }

/** The big lesson stamp: a wooden knob on a turned neck, a gold collar, a red drum with the lesson's check on it and a
 *  dark rubber pad. `foot`: the middle of its pad on the floor; `k`: its size (1 = about his height). `lift`: how high
 *  it stands off the floor (bouncing). The seal it prints: `seal()`. */
export function stamp(v: View, foot: P3, k = 1, lift = 0): string {
  const o: P3 = [foot[0], foot[1] - 250 * k - lift, foot[2]];
  const knob = at([[0, 0, 0], [4, 17, 17], [14, 29, 29], [34, 35, 35], [54, 30, 30], [66, 18, 18]], o, k);
  const neck = at([[62, 17, 17], [84, 14.5, 14.5], [104, 18, 18], [118, 26, 26]], o, k);
  const collar = at([[114, 40, 40], [118, 50, 50], [130, 54, 54], [138, 52, 52]], o, k);
  const drum = at([[134, 70, 70], [139, 79, 79], [146, 81, 81], [226, 81, 81], [232, 78, 78]], o, k);
  const pad = at([[228, 80, 80], [234, 85, 85], [248, 85, 85], [250, 82, 82]], o, k);
  const part = (L: Lathe, T: Tone, kind: 'wood' | 'metal' | 'leather', over = '') => mass([L.outline(v)], T, { ...lit(turned(L, v, 0.36), kind, T, { k: 0.85 }), over });
  // (the check on the drum: a gold disc and a white tick, turned towards the viewer a little round to its lit side)
  const y = o[1] + 186 * k, th = facing(drum, y, v) - 18;
  const disc = drum.decal(th, y, oval(0, 0, 30 * k, 30 * k, 40), v), tick = drum.line([[th - 14, y + 1 * k], [th - 4, y + 11 * k], [th + 16, y - 11 * k]].map(([t, q]) => [t, q] as P2), v);
  const mark = fill(disc, GOLD.c) + line(disc, GOLD.ink!, 2.2) + line(tick, '#FFFFFF', 7.5 * k, ' stroke-linecap="round" stroke-linejoin="round"');
  const bands = line(drum.ring(() => o[1] + 146 * k, v), RED.hi!, 2.4, ' stroke-opacity=".7"') + line(drum.ring(() => o[1] + 224 * k, v), RED.sh, 2.2, ' stroke-opacity=".45"');
  return mass([pad.outline(v)], PAD, { dx: -5 * k, dy: -3 * k }) + part(drum, RED, 'wood', mark + bands) + part(collar, GOLD, 'metal') + part(neck, WOOD, 'wood') + part(knob, WOOD, 'wood');
}

/** A soft shadow on the floor under something (flat, darker than the ground). */
export function floorShade(v: View, foot: P3, rx: number, rz: number, colour: string, op = 0.35): string {
  const pts: P2[] = []; for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2, p: P3 = [foot[0] + rx * Math.cos(t), foot[1], foot[2] + rz * Math.sin(t)]; pts.push([v.x(p), foot[1] + v.z(p) * 0.18]); }
  return fill(poly(pts), colour, ` fill-opacity="${op}"`);
}
