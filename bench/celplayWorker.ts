// The thread that works out what the figure on bench/celplay.html looks like.
import track from '../src/ui/costumes/world/pearldiver5.track?url';
import { diverFilm } from '../src/ui/costumes/world/pearldiver5Film';
import { serve } from '../src/ui/rig/celplay';
serve(fetch(track).then((r) => r.arrayBuffer()).then(diverFilm), self as unknown as Parameters<typeof serve>[1]);
