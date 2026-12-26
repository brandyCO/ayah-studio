// A costume on its bones, drawn as a phone draws it: textures once, then only the points move. ?c= which one (camel, horse,
// kurdish.girl), ?live=1 its own clock, ?film=1 played from its recording, ?k= pixels a unit.
// __at(t) one frame, __sheet(times, per), __time(n) the cost of a frame. docs/costume-recipe.md says how it is used.
import { snug } from '../src/ui/costumes/kit/snug';
import { LIMIT } from '../src/ui/costumes/kit/body3';
import { setAnime, setClean, type Fig } from '../src/ui/figure';
import { costume, wear } from '../src/ui/costumes/kit/all';
import { filmOf } from '../src/ui/costumes/kit/take';
import { lay, laid, see, shows, solid } from '../src/ui/rig/mesh';
import { passes, rgb } from '../src/ui/rig/flat';
import { Player } from '../src/ui/rig/film';
import { pictures, write } from '../src/ui/rig/suit';
import { Painter, texture } from '../src/ui/rig/webgl';
import { reach, type Reach } from '../src/ui/costumes/kit/real';
import type { Clip } from '../src/ui/rig/skeleton';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d), KK = N('k', 2), cos = await costume(q.get('c') ?? 'camel'), { at: [cx, cy] = [16, 27], high = 480, bg: paper = 'BFE3F2' } = cos.film ?? {};
// (its film's own frame, unless another is asked for)
const W = N('w', high), H = N('h', high), X0 = N('x', high / 2 - cx), Y0 = N('y', high / 2 - cy);
const WHO: Record<string, Partial<Fig>> = { man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, outfit: 0, hold: 0 }, boy: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 } };
const cv = document.getElementById('c') as HTMLCanvasElement, gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!, brush = new Painter(gl);
const wait = (await fetch('./mocap/wait.json').then((r) => r.json())) as Clip;
const t0 = performance.now(), suit = await wear(cos, wait, WHO[q.get('who') ?? '']), D = suit.drawing, mover = suit.mover, cutMs = performance.now() - t0;
const pics = new Map<string, WebGLTexture>(); let px = 0;
for (const p of D.parts) for (const c of [p.pic, p.kind === 'strip' ? p.other : undefined]) if (c && !pics.has(c.svg)) { const t = await texture(gl, c, KK * 1.15); pics.set(c.svg, t.t); px += t.w * t.h; }
const drawMs = performance.now() - t0 - cutMs, at = D.parts.map(laid), view = (M: typeof mover.moved) => see(M, D.rests, 1, 0, seen); let seen: ReturnType<typeof see> | undefined;
const player = q.get('film') ? new Player(filmOf(suit)) : undefined;
const hide = new Set((q.get('hide') ?? '').split(',')), only = q.get('only')?.split(',');
const flat = cos.flat?.map(rgb);
function draw(t: number, k: number, x: number, y: number) {
  const cam = cos.film?.cam?.(t < mover.open ? t : mover.open + ((t - mover.open) % mover.loop));
  if (cam) { x += k * cam.about[0] * (1 - cam.zoom); y += k * cam.about[1] * (1 - cam.zoom); k *= cam.zoom; }
  const M = player ? player.to(t) : (seen = view(mover.to(t)));
  D.parts.forEach((p, i) => {
    if (!(player ? player.shown(i) : shows(p, M.p)) || hide.has(p.name) || (only && !only.includes(p.name))) return;
    lay(p, M, at[i]);
  });
  for (const s of passes(M.p, flat)) {
    brush.begin(k, x + s.dx * k, y); brush.between(k, y, s.from, s.to); let whole = true;
    D.parts.forEach((p, i) => {
      if (!(player ? player.shown(i) : shows(p, M.p)) || hide.has(p.name) || (only && !only.includes(p.name))) return;
      const tint = p.plain ? undefined : s.tint;
      if (s.cut !== undefined && whole !== !!p.plain) { whole = !!p.plain; brush.between(k, y, s.from, whole ? s.to : s.cut); }
      brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, solid(p, M.p), tint ?? (p.kind === 'strip' ? p.shade?.tint : undefined));
      if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, solid(p, M.p), tint);
    });
  }
  brush.between(k, y);
}
const bg = (q.get('bg') ?? paper).match(/../g)?.map((h) => parseInt(h, 16) / 255) as [number, number, number] | undefined; // (`&bg=`: a colour)
const size = (w: number, h: number) => { cv.width = w; cv.height = h; };
const w = window as unknown as Record<string, unknown>;
w.__at = (t: number) => { if (cv.width !== Math.round(W * KK) || cv.height !== Math.round(H * KK)) size(Math.round(W * KK), Math.round(H * KK)); brush.begin(KK, 0, 0, bg ?? [1, 1, 1]); draw(t, KK, X0 * KK, Y0 * KK); };
// (poses by themselves, before there is a scene: each `{ body, hands, t, feet }`, kit/real.ts; `t` whose face and hand shapes; his cloth has a whole round to come to rest)
w.__limits = LIMIT; w.__poses = (L: { pose?: string; body?: Record<string, number>; hands?: [Reach?, Reach?]; t?: number }[], per: number) => { size(per * W * KK, Math.ceil(L.length / per) * H * KK); brush.begin(KK, 0, 0, bg ?? [1, 1, 1]); L.forEach((o, i) => { mover.held = reach(suit.frame, { ...mover.rest, ...cos.poses?.[o.pose ?? ''] as Record<string, number>, ...o.body }, o.hands ?? []); draw((o.t ?? mover.open) + (i + 1) * mover.loop, KK, ((i % per) * W + X0) * KK, (Math.floor(i / per) * H + Y0) * KK); }); mover.held = undefined; };
w.__sheet = (ts: number[], per: number) => { size(per * W * KK, Math.ceil(ts.length / per) * H * KK); brush.begin(KK, 0, 0, [1, 1, 1]); ts.forEach((t, i) => draw(t, KK, ((i % per) * W + X0) * KK, (Math.floor(i / per) * H + Y0) * KK)); };
w.__time = (n: number) => { let a = performance.now(); mover.to(0); for (let i = 1; i <= n; i++) mover.to(i / 60); const solveMs = (performance.now() - a) / n; a = performance.now(); for (let i = 0; i < n; i++) { const M = view(mover.moved); D.parts.forEach((p, j) => lay(p, M, at[j])); }; return { solveMs, layMs: (performance.now() - a) / n, parts: D.parts.length, points: at.reduce((s, q) => s + q.a.length, 0), megapixels: +(px / 1e6).toFixed(2), cutMs: Math.round(cutMs), drawMs: Math.round(drawMs) }; };
// (for scripts/suit.mjs: its pictures, `px` pixels a unit, `fast` for a drawing of him turning, seen a tenth of a second; then the costume as one file)
const text = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }, bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let film: ReturnType<typeof filmOf> | undefined; w.__snug = () => { film = filmOf(suit); return snug(suit); }; // (its film first: which moments are kept goes by the whole grids)
w.__suitPics = (px: number, fast: number) => Promise.all(pictures(D.parts).map(async ({ pic: { svg, box: [x, y, a, b] }, of }) => {
  const quick = of.when?.by === 'spin', k = quick ? fast : px, im = new Image(), c = document.createElement('canvas'); c.width = Math.ceil(a * k); c.height = Math.ceil(b * k);
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${x} ${y} ${a} ${b}" preserveAspectRatio="none">${svg}</svg>`)}`; await im.decode(); c.getContext('2d')!.drawImage(im, 0, 0);
  return { quick, png: c.toDataURL('image/png').split(',')[1] };
}));
w.__suitFile = async (art: string[], still: number) => text(await write({ id: cos.id, paper, view: [-X0, -Y0, W, H], open: mover.open, loop: mover.loop, still, flat: cos.flat }, D.parts, film ?? filmOf(suit), art.map(bytes)));
w.__mover = mover; w.__loop = mover.loop; w.__open = mover.open; w.__suit = suit; w.__drawing = D;
if (q.get('live')) { const z = performance.now(), loop = (n: number) => { (w.__at as (t: number) => void)((n - z) / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
w.__ready = true;
