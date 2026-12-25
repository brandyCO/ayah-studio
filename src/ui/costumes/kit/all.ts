// Every costume there is: a file in ../suits (or a thread's own folder beside it) that exports a `Costume` is found by itself.
import type { Clip } from '../../rig/skeleton';
import { record, type Film } from '../../rig/film';
import { see, type Part } from '../../rig/mesh';
import { normalize, DEFAULT } from '../../figure';
import type { Fig } from '../common';
import { build, type Costume, type Drawing } from './build';
import { Frame } from './frame';
import { SuitMover } from './mover';

const files = import.meta.glob<Record<string, unknown>>(['../suits/**/*.ts', '../animals/**/*.ts', '../nature/**/*.ts', '../world/**/*.ts']);
const isCostume = (q: unknown): q is Costume => !!q && typeof q === 'object' && 'stance' in q && 'play' in q && 'id' in q;
/** The costume of this name: `horse` is in horse.ts; `kurdish.girl` is the one called so in kurdish.ts. */
export async function costume(id: string): Promise<Costume> {
  const [file] = id.split('.'), at = Object.keys(files).find((p) => p.endsWith(`/${file}.ts`)); if (!at) throw new Error(`no costume ${id}`);
  const found = Object.values(await files[at]()).filter(isCostume).find((q) => q.id === id); if (!found) throw new Error(`no costume ${id} in ${at}`);
  return found;
}
export interface Worn { c: Costume; drawing: Drawing; mover: SuitMover; frame: Frame; /** Its params that jump, never read between two. */ steps: string[] }
/** A costume on a person: his own look under it, `who` over that. */
export async function wear(c: Costume, wait: Clip, who: Partial<Fig> = {}): Promise<Worn> {
  const f = normalize({ ...DEFAULT, head: 0, hold: 0, glasses: 0, ...c.who, ...who } as Fig), F = new Frame(c.stance, c.heads, c.swaps, c.reach); F.hang(c.chains?.(F) ?? {}, c.own?.(F) ?? {});
  const mover = new SuitMover(c, F, wait), drawing = await build(c, f, F, mover);
  return { c, drawing, mover, frame: F, steps: [...new Set(['mood', 'head', 'flat', ...drawing.parts.flatMap((p: Part) => (p.when ? [p.when.by] : []))])] };
}
/** Its whole scene as a film: the opening once, then what goes round, from when everything hanging has settled into it. */
export function filmOf(w: Worn, fps = 30): Film {
  const { mover, drawing } = w, { open, loop } = mover; let seen: ReturnType<typeof see> | undefined; const at = (t: number) => (seen = see(mover.to(t), drawing.rests, 1, 0, seen)), steps = w.steps;
  return open ? record(at, { from: 0, n: Math.round((open + loop * 2) * fps), fps, loop: true, back: Math.round((open + loop) * fps), steps }) : record(at, { from: loop, n: Math.round(loop * fps), fps, loop: true, steps });
}
