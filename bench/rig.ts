// The camel on the skeleton, drawn as a phone draws it: textures once, then only the points move. ?live=1 its own clock,
// ?film=1 played from its recording, ?mesh=1 the grids and bones over it, ?k= pixels a unit. __at(t) one frame, __sheet(times, per), __time(n) the cost of a frame.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { camelSuitDrawing } from '../src/ui/costumes/camelSuitRig';
import { CamelSuitMover, FACES, LOOP } from '../src/ui/costumes/camelSuitAct';
import { lay, laid, see, shows } from '../src/ui/rig/mesh';
import { Player, record } from '../src/ui/rig/film';
import { pack } from '../src/ui/rig/pack';
import { Painter, texture } from '../src/ui/rig/webgl';
import type { Clip } from '../src/ui/rig/skeleton';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d), KK = N('k', 2), W = N('w', 330), H = N('h', 370), X0 = N('x', 175), Y0 = N('y', 140);
const WHO: Record<string, Partial<Fig>> = { man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 }, boy: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, outC: 5, hold: 0, beard: 0 } };
const cv = document.getElementById('c') as HTMLCanvasElement, gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!, brush = new Painter(gl);
const wait = (await fetch('./mocap/wait.json').then((r) => r.json())) as Clip;
const t0 = performance.now(), D = await camelSuitDrawing(normalize({ ...DEFAULT, ...WHO[q.get('who') ?? 'man'] } as Fig), FACES), cutMs = performance.now() - t0;
const pics = new Map<string, WebGLTexture>(); let px = 0;
for (const p of D.parts) for (const c of [p.pic, p.kind === 'strip' ? p.other : undefined]) if (c && !pics.has(c.svg)) { const t = await texture(gl, c, KK * 1.15); pics.set(c.svg, t.t); px += t.w * t.h; }
const drawMs = performance.now() - t0 - cutMs, mover = new CamelSuitMover(wait), at = D.parts.map(laid), view = (M: typeof mover.moved) => see(M, D.rests, 1, 0, seen); let seen: ReturnType<typeof see> | undefined;
// (its second time round, when what hangs has settled into the loop)
const film = record((t) => (seen = view(mover.to(t))), { from: LOOP, n: Math.round(LOOP * 30), fps: 30, loop: true, steps: ['mood', 'head', 'look0', 'look1', 'hand'] }), player = new Player(film);
const hide = new Set((q.get('hide') ?? '').split(',')), only = q.get('only')?.split(',');
function draw(t: number, k: number, x: number, y: number) {
  const M = q.get('film') ? player.to(t) : (seen = view(mover.to(t)));
  D.parts.forEach((p, i) => {
    if (!shows(p, M.p) || hide.has(p.name) || (only && !only.includes(p.name))) return;
    lay(p, M, at[i]); brush.begin(k, x, y);
    brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, 1, p.kind === 'strip' ? p.shade?.tint : undefined);
    if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, 1);
  });
}
const bg = q.get('bg')?.match(/../g)?.map((h) => parseInt(h, 16) / 255) as [number, number, number] | undefined; // (`&bg=`: a colour)
const size = (w: number, h: number) => { cv.width = w; cv.height = h; };
const w = window as unknown as Record<string, unknown>;
w.__at = (t: number) => { if (cv.width !== W * KK) size(W * KK, H * KK); brush.begin(KK, 0, 0, bg ?? [1, 1, 1]); draw(t, KK, X0 * KK, Y0 * KK); };
w.__sheet = (ts: number[], per: number) => { size(per * W * KK, Math.ceil(ts.length / per) * H * KK); brush.begin(KK, 0, 0, [1, 1, 1]); ts.forEach((t, i) => draw(t, KK, ((i % per) * W + X0) * KK, (Math.floor(i / per) * H + Y0) * KK)); };
w.__time = (n: number) => { let a = performance.now(); mover.to(0); for (let i = 1; i <= n; i++) mover.to(i / 60); const solveMs = (performance.now() - a) / n; a = performance.now(); for (let i = 0; i < n; i++) { const M = view(mover.moved); D.parts.forEach((p, j) => lay(p, M, at[j])); }; return { solveMs, layMs: (performance.now() - a) / n, parts: D.parts.length, points: at.reduce((s, q) => s + q.a.length, 0), megapixels: +(px / 1e6).toFixed(2), cutMs: Math.round(cutMs), drawMs: Math.round(drawMs) }; };
w.__film = film;
// (for scripts/rig-export.mjs)
w.__pack = () => pack(D.parts, film); w.__play = (n: number) => { let a = performance.now(); for (let i = 0; i < n; i++) player.to(i / 60); const read = (performance.now() - a) / n; a = performance.now(); for (let i = 0; i < n; i++) { const M = player.to(i / 60); D.parts.forEach((p, j) => { if (shows(p, M.p)) lay(p, M, at[j]); }); } return { read, all: (performance.now() - a) / n }; };
w.__mover = mover; w.__loop = LOOP; w.__drawing = D;
if (q.get('live')) { const z = performance.now(), loop = (n: number) => { (w.__at as (t: number) => void)((n - z) / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
w.__ready = true;
