// The animal suits. ?a=fennec. ?still=1&deg=-44,0,90 the still at angles (&plain=1 the plain character beside it);
// else on the skeleton: __at(t), __sheet(times, per), __time(n). ?k= pixels a unit.
import { DEFAULT, normalize, setAnime, setClean, figureSvg, type Fig } from '../src/ui/figure';
import { ANIMALS } from '../src/ui/costumes/animals';
import { kitSuit } from '../src/ui/costumes/animals/kit';
import { build, kitDrawing } from '../src/ui/costumes/animals/kitRig';
import { KitMover, restOf } from '../src/ui/costumes/animals/kitAct';
import { lay, laid, see, shows } from '../src/ui/rig/mesh';
import { Player, record } from '../src/ui/rig/film';
import { Painter, texture } from '../src/ui/rig/webgl';
import type { Clip } from '../src/ui/rig/skeleton';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d), KK = N('k', 2), W = N('w', 360), H = N('h', 480), X0 = N('x', 180), Y0 = N('y', 240);
const WHO: Record<string, Partial<Fig>> = { man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 }, boy: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, outC: 5, hold: 0, beard: 0 }, woman: { body: 1, skin: 1, hair: 3, head: 0, outfit: 0, outC: 3, hold: 0, beard: 0 } };
const A = ANIMALS[q.get('a') ?? 'fennec'], fig = normalize({ ...DEFAULT, ...WHO[q.get('who') ?? 'man'] } as Fig);
const cv = document.getElementById('c') as HTMLCanvasElement, w = window as unknown as Record<string, unknown>;
if (q.get('still')) {
  const degs = (q.get('deg') ?? String(A.stance.deg)).split(',').map(Number), per = degs.length, plain = q.get('plain');
  const cells = degs.map((d) => kitSuit(A.kit, fig, d, d === A.stance.deg ? A.stance.pose : { ...A.stance.pose, head: { ...A.stance.pose.head, turn: 0 } }));
  if (plain) cells.push(figureSvg(fig, { still: true }));
  const n = cells.length, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n * W * KK}" height="${H * KK}" viewBox="0 0 ${n * W} ${H}"><rect width="100%" height="100%" fill="#fff"/>${cells.map((c, i) => `<g transform="translate(${i * W + X0} ${Y0})">${c}</g>`).join('')}</svg>`;
  const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(svg)}`; await im.decode(); void per;
  cv.width = n * W * KK; cv.height = H * KK; cv.getContext('2d')!.drawImage(im, 0, 0);
  w.__svg = svg; w.__ready = true;
} else {
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!, brush = new Painter(gl);
  const wait = (await fetch('./mocap/wait.json').then((r) => r.json())) as Clip, B = build(A.rig), act = A.act(restOf(B));
  const t0 = performance.now(), D = await kitDrawing(B, fig, act.faces), cutMs = performance.now() - t0;
  const pics = new Map<string, WebGLTexture>(); let px = 0;
  for (const p of D.parts) for (const c of [p.pic, p.kind === 'strip' ? p.other : undefined]) if (c && !pics.has(c.svg)) { const t = await texture(gl, c, KK * 1.15); pics.set(c.svg, t.t); px += t.w * t.h; }
  const mover = new KitMover(B, act, wait), at = D.parts.map(laid); let seen: ReturnType<typeof see> | undefined;
  const view = (M: typeof mover.moved) => see(M, D.rests, 1, 0, seen);
  const film = record((t) => (seen = view(mover.to(t))), { from: act.loop, n: Math.round(act.loop * 30), fps: 30, loop: true, steps: ['mood', 'head', 'look0', 'look1', 'hand0', 'hand1'] }), player = new Player(film);
  const hide = new Set((q.get('hide') ?? '').split(','));
  const BG = (q.get('bg') ?? 'ffffff').match(/../g)!.map((h) => parseInt(h, 16) / 255) as [number, number, number];
  const draw = (t: number, k: number, x: number, y: number) => {
    const M = q.get('live') ? (seen = view(mover.to(t))) : player.to(t);
    D.parts.forEach((p, i) => { if (!shows(p, M.p) || hide.has(p.name)) return; lay(p, M, at[i]); brush.begin(k, x, y); brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, 1, p.kind === 'strip' ? p.shade?.tint : undefined); if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, 1); });
  };
  const size = (a: number, b: number) => { cv.width = a; cv.height = b; };
  w.__at = (t: number) => { if (cv.width !== W * KK) size(W * KK, H * KK); brush.begin(KK, 0, 0, BG); draw(t, KK, X0 * KK, Y0 * KK); };
  w.__sheet = (ts: number[], per: number) => { size(per * W * KK, Math.ceil(ts.length / per) * H * KK); brush.begin(KK, 0, 0, BG); ts.forEach((t, i) => draw(t, KK, ((i % per) * W + X0) * KK, (Math.floor(i / per) * H + Y0) * KK)); };
  w.__time = (n: number) => { let a = performance.now(); mover.to(0); for (let i = 1; i <= n; i++) mover.to(i / 60); return { solveMs: (performance.now() - a) / n, parts: D.parts.length, megapixels: +(px / 1e6).toFixed(2), cutMs: Math.round(cutMs) }; };
  w.__rest = restOf(B); w.__loop = act.loop; w.__ready = true;
}
