// The native frame moves (shellMove.ts), once loaded after the first screen (main.ts): screens opened outside the
// router (the profile page) ask here, so they need not load it themselves. Null on the website and until then.
import type * as Move from './shellMove';

let m: typeof Move | null = null;
export const mover = (): typeof Move | null => (m?.moveOn() ? m : null);
export function setMover(x: typeof Move) { m = x; }
