// The same figure drawn again in one flat colour: a row of shadows of himself behind him (`echo1`…), himself as a cut-out
// (`flat`: 1), and his own colours coming into it from the top down (`dye`). Only what is drawn: no part, no picture more.
// And what somebody stands in: `cut` hides him below a height (tens of units; 40 and more: nothing is hidden), all but the
// plain parts, so a sack or a pot hides him without anything painted over the floor.
// Its params: `echo1`..: how far off each of them is, in tens of units (0: right behind him, not drawn); `flat` 1: he is in one
// colour; `dye`: down to which height he has his own again, in tens of units.
import type { Params } from './mesh';

export type Rgb = [number, number, number];
/** One time through all the parts: moved by `dx`, in this colour (none: their own), only between two heights. */
export interface Pass { dx: number; tint?: Rgb; from?: number; to?: number; /** Parts that are not plain: only above this. */ cut?: number }
export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const plain: Pass[] = [{ dx: 0 }];
/** What has to be drawn, the farthest first. `colours`: his own as a cut-out, then those of the ones behind him. */
export function passes(p: Params, colours?: Rgb[]): Pass[] {
  if (!colours) return p.cut !== undefined && p.cut < 40 ? [{ dx: 0, cut: p.cut * 10 }] : plain;
  const out: Pass[] = [];
  for (let i = colours.length - 1; i > 0; i--) { const dx = (p[`echo${i}`] ?? 0) * 10; if (Math.abs(dx) > 0.5) out.push({ dx, tint: colours[i] }); }
  if (p.flat !== 1) { out.push(plain[0]); return out; }
  const y = (p.dye ?? -99) * 10; if (y > -300) out.push({ dx: 0, to: y }); out.push({ dx: 0, tint: colours[0], from: y > -300 ? y : undefined });
  return out;
}
