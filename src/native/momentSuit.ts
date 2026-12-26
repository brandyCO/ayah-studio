// The everyday person's two moments as phone files (.suit v2), made on the phone for the user's own look, then played by the
// phone with showSuit (./suit). Everything heavy is loaded only when one is made (../ui/costumes/daySuit).
import type { Fig } from '../ui/dayFigure';
import type { MomentKey, MomentSuitOptions } from '../ui/costumes/daySuit';

export type { MomentKey, MomentSuitOptions };

/** The bytes of a `.suit` v2 file of the moment `key` (Day 7: `day7orig`, Lesson complete: `complete4`) acted by `fig` (the
 *  figure code, or its slots). `rtl`: the interface reads right to left. */
export async function momentSuit(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions = {}): Promise<Uint8Array> {
  const { momentSuit: make } = await import('../ui/costumes/daySuit');
  return make(key, fig, o);
}
