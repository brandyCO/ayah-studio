// The everyday people acting their moments on the skeleton, drawn as a phone draws them: textures once, then only the
// points move. ?m= the moment (rest, five, …), ?who=man|woman|boy|girl, ?k= pixels a unit, ?w ?h ?x ?y the frame and where
// they stand in it, ?edge= the screen's bottom edge (units, a line is drawn), ?live=1 its own clock. __at(t) one frame,
// __sheet(times, per), __time(n) the cost of a frame, __film / __pack for the phone.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { dayDrawing, dayRig } from '../src/ui/costumes/everydayRig';
import { DayMover, planOf } from '../src/ui/costumes/everydayAct';
import { MOMENTS } from '../src/ui/costumes/everydayMoments';
import { lay, laid, see, shows } from '../src/ui/rig/mesh';
import { Player, record } from '../src/ui/rig/film';
import { pack } from '../src/ui/rig/pack';
import { Painter, texture } from '../src/ui/rig/webgl';
setAnime(true); setClean(false);
// (the same four as bench/everyday.ts)
const WHO: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  woman: { body: 1, skin: 2, head: 4, headC: 1, outfit: 3, outC: 8 },
  boy: { body: 2, skin: 1, hair: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  girl: { body: 3, skin: 4, head: 4, headC: 3, glasses: 1, outfit: 3, outC: 5 },
};
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d), KK = N('k', 2), W = N('w', 330), H = N('h', 440), X0 = N('x', 165), Y0 = N('y', 190);
const cv = document.getElementById('c') as HTMLCanvasElement, gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!, brush = new Painter(gl);
const f = normalize({ ...DEFAULT, hold: 0, ...WHO[q.get('who') ?? 'man'] } as Fig), m = MOMENTS[q.get('m') ?? 'rest'](dayRig(f));
const plan = planOf(m), t0 = performance.now(), D = await dayDrawing(f, plan.faces, plan.hands), cutMs = performance.now() - t0;
const pics = new Map<string, WebGLTexture>(); let px = 0;
for (const p of D.parts) for (const c of [p.pic, p.kind === 'strip' ? p.other : undefined]) if (c && !pics.has(c.svg)) { const t = await texture(gl, c, KK * 1.15); pics.set(c.svg, t.t); px += t.w * t.h; }
const drawMs = performance.now() - t0 - cutMs, mover = new DayMover(D.rig, m), at = D.parts.map(laid);
let seen: ReturnType<typeof see> | undefined; const view = (M: typeof mover.moved) => (seen = see(M, D.rests, 1, 0, seen));
const film = record((t) => view(mover.to(t)), { from: 0, n: Math.round(m.len * 30) + 1, fps: 30, loop: false, steps: ['mood', 'head', 'hand0', 'hand1', 'top0', 'top1', 'out0', 'out1', 'ground'] }), player = new Player(film);
const hide = new Set((q.get('hide') ?? '').split(',')), only = q.get('only')?.split(','), edge = q.get('edge') ? N('edge', 0) : undefined;
let pick: ((name: string) => boolean) | undefined; // (only some parts, for a still with something between them)
function draw(t: number, k: number, x: number, y: number) {
  const M = q.get('film') ? player.to(t) : view(mover.to(t));
  D.parts.forEach((p, i) => {
    if (!shows(p, M.p) || hide.has(p.name) || (only && !only.includes(p.name)) || (pick && !pick(p.name))) return;
    lay(p, M, at[i]); brush.begin(k, x, y);
    brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, 1, p.kind === 'strip' ? p.shade?.tint : undefined);
    if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, 1);
  });
}
const bg = (q.get('bg')?.match(/../g)?.map((h) => parseInt(h, 16) / 255) ?? [1, 1, 1]) as [number, number, number];
const size = (w: number, h: number) => { cv.width = w; cv.height = h; };
// (the screen's edge: below it nothing shows, as on the phone)
const cut = (x: number, y: number) => { if (edge === undefined) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(x * KK, cv.height - (y + edge) * KK, W * KK, (edge + Y0) * KK); };
const w = window as unknown as Record<string, unknown>;
w.__at = (t: number) => { if (cv.width !== W * KK) size(W * KK, H * KK); gl.disable(gl.SCISSOR_TEST); brush.begin(KK, 0, 0, bg); cut(0, Y0); draw(t, KK, X0 * KK, Y0 * KK); gl.disable(gl.SCISSOR_TEST); };
w.__sheet = (ts: number[], per: number) => { size(per * W * KK, Math.ceil(ts.length / per) * H * KK); gl.disable(gl.SCISSOR_TEST); brush.begin(KK, 0, 0, bg); ts.forEach((t, i) => { const gx = (i % per) * W, gy = Math.floor(i / per) * H; cut(gx, gy + Y0); draw(t, KK, (gx + X0) * KK, (gy + Y0) * KK); gl.disable(gl.SCISSOR_TEST); }); };
w.__time = (n: number) => { let a = performance.now(); mover.to(0); for (let i = 1; i <= n; i++) mover.to((i / 60) % m.len); const solveMs = (performance.now() - a) / n; a = performance.now(); for (let i = 0; i < n; i++) { const M = view(mover.moved); D.parts.forEach((p, j) => lay(p, M, at[j])); } return { solveMs, layMs: (performance.now() - a) / n, parts: D.parts.length, points: at.reduce((s, q) => s + q.a.length, 0), megapixels: +(px / 1e6).toFixed(2), cutMs: Math.round(cutMs), drawMs: Math.round(drawMs) }; };
w.__bg = (r: number, g: number, b2: number) => { bg[0] = r; bg[1] = g; bg[2] = b2; }; w.__only = (pre: string | null) => { pick = pre ? (n: string) => n.startsWith(pre) : undefined; }; w.__m = m; w.__film = film; w.__pack = () => pack(D.parts, film); w.__mover = mover; w.__len = m.len; w.__ticks = m.ticks ?? []; w.__drawing = D;
if (q.get('live')) { const z = performance.now(), loop = (n: number) => { (w.__at as (t: number) => void)(((n - z) / 1000) % (m.len + 0.6)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
w.__ready = true;
