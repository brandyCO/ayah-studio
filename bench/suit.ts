// A costume's finished file, played (docs/costume-file.md). ?f= its address, ?k= pixels a unit, ?live=1 its own clock.
// __at(t) one frame; __points(t), __cost(t) for tests; scripts/suit.mjs uses it.
import { rgb } from '../src/ui/rig/flat';
import { SuitPlayer } from '../src/ui/rig/play';
const q = new URLSearchParams(location.search), k = +(q.get('k') ?? 1), cv = document.getElementById('c') as HTMLCanvasElement, gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!;
const s = await SuitPlayer.open(gl, await (await fetch(q.get('f')!)).arrayBuffer()), [x, y, w, h] = s.head.view, bg = rgb(`#${s.head.paper}`), W = window as unknown as Record<string, unknown>;
cv.width = Math.round(w * k); cv.height = Math.round(h * k); const at = (t: number) => s.draw(t, -x * k, -y * k, k, bg);
W.__at = at; W.__points = (t: number) => s.points(t); W.__cost = (t: number) => s.cost(t); W.__head = s.head;
if (q.get('live')) { const z = performance.now(), go = (n: number) => { at((n - z) / 1000); requestAnimationFrame(go); }; requestAnimationFrame(go); }
W.__ready = true;
