// How a face goes from one feeling to the next (celHead.ts draws it): a feeling is a set of numbers, and every number goes to its next
// place like something on a spring. The eyes are first, his brows and lids a drawing later, his mouth and jaw last, each a little too
// far and back. All of it is a function of the time, so any moment can be asked for by itself.
import { REST, type Face } from './celHead';

export type Mood = Partial<Face>;
type Key = keyof Face;
const EYES: Key[] = ['eye0', 'eye1', 'gx', 'gy', 'ir', 'tight', 'laugh'], BROWS: Key[] = ['in0', 'mid0', 'out0', 'in1', 'mid1', 'out1', 'knit', 'slant', 'low'];
/** [how much later, how fast, how much it swings (1: not at all)] */
const HOW = (k: Key): [number, number, number] => (EYES.includes(k) ? [0, 58, 0.92] : BROWS.includes(k) ? [0.012, 40, 0.62] : [0.028, 36, 0.66]);
/** Where a thing on a spring is, `t` seconds after it was let go (0 .. 1). */
const spring = (t: number, w: number, z: number) => { if (t <= 0) return 0; if (t * w * z > 14) return 1; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t)); };
const KEYS = Object.keys(REST) as Key[];

export class FaceTrack {
  private full: Face[]; private how = KEYS.map(HOW);
  /** `mood`: when which feeling starts (`slow`: this one takes its time, so many times as long); `blinks`: when his lids fall by themselves. */
  constructor(private moods: Record<string, Mood>, private mood: [number, string, number?][], private blinks: number[], private loop: number) { this.full = mood.map(([, n]) => ({ ...REST, ...this.moods[n] })); }
  at(t: number): Face {
    const { mood, full, loop } = this, out = { ...REST }; t = ((t % loop) + loop) % loop; const n = mood.length;
    KEYS.forEach((k, j) => {
      const [late, w, z] = this.how[j]; let v = 0, was = full[n - 1][k];
      // (from the end of the loop before this one on)
      for (let i = -2; i < n; i++) { const q = (i + n) % n, at = mood[q][0] - (i < 0 ? loop : 0), s = mood[q][2] ?? 1; if (at > t) break; const to = full[q][k]; if (i === -2) { v = was = to; continue; } v += (to - was) * spring(t - at - late * s, w / s, z); was = to; }
      out[k] = v;
    });
    let shut = 0; for (const b of this.blinks) { const u = t - b; if (u > 0 && u < 0.17) shut = Math.max(shut, u < 0.05 ? u / 0.05 : u < 0.07 ? 1 : 1 - (u - 0.07) / 0.1); }
    if (shut) { const e = 1 - shut * shut * (3 - 2 * shut); out.eye0 *= e; out.eye1 *= e; }
    out.eye0 = Math.max(0, out.eye0); out.eye1 = Math.max(0, out.eye1); for (const k of ['tight', 'laugh', 'up', 'lo', 'tongue', 'gaps', 'ms', 'mr'] as Key[]) out[k] = Math.max(0, Math.min(1, out[k])); return out;
  }
}
