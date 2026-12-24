// A world outfit on its bones, played (?c=kashmiri&k=2&w=540&h=540): drawn as a phone draws it (textures once, then only
// the points move), with its own scene round it on a 2D canvas. __at(t) one frame into #o, __jpg() that frame.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { WORLD } from '../src/ui/costumes/world';
import { KashmiriMover, kashmiriDrawing, snow, warmAt, LENGTH } from '../src/ui/costumes/world/kashmiriAct';
import { lay, laid, see, shows } from '../src/ui/rig/mesh';
import { Painter, texture } from '../src/ui/rig/webgl';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d), KK = N('k', 2), W = N('w', 540), H = N('h', 540), X0 = N('x', 270), Y0 = N('y', 190);
const c = q.get('c') ?? 'kashmiri', out = document.getElementById('o') as HTMLCanvasElement, cv = document.getElementById('g') as HTMLCanvasElement;
out.width = cv.width = W * KK; out.height = cv.height = H * KK;
const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true })!, brush = new Painter(gl), g = out.getContext('2d')!;
const f = normalize({ ...DEFAULT, ...WORLD[c].who } as Fig);
const D = await kashmiriDrawing(f), mover = new KashmiriMover(), at = D.parts.map(laid), pics = new Map<string, WebGLTexture>();
for (const p of D.parts) if (!pics.has(p.pic.svg)) pics.set(p.pic.svg, (await texture(gl, p.pic, KK * 1.15)).t);
function frame(t: number) {
  const M = see(mover.to(t), D.rests, 1, 0);
  brush.begin(KK, X0 * KK, Y0 * KK, [0, 0, 0]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  D.parts.forEach((p, i) => { if (!shows(p, M.p)) return; const o = D.op[p.name], op = o ? M.p[o] ?? 1 : 1; if (op < 0.005) return; lay(p, M, at[i]); brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, op); });
  // (a cold blue morning that warms round him)
  const w = warmAt(t), bg = g.createRadialGradient(X0 * KK, (Y0 + 150) * KK, 10, X0 * KK, (Y0 + 150) * KK, 330 * KK);
  bg.addColorStop(0, w > 0 ? `rgb(${Math.round(196 + 52 * w)},${Math.round(226 + 6 * w)},${Math.round(242 - 30 * w)})` : '#C4E2F2'); bg.addColorStop(1, '#B6DAEE');
  g.fillStyle = bg; g.fillRect(0, 0, out.width, out.height);
  g.fillStyle = 'rgba(29,36,64,.13)'; g.beginPath(); g.ellipse(X0 * KK + 8 * KK, (Y0 + 216) * KK, 86 * KK, 11 * KK, 0, 0, 7); g.fill();
  snow(g, t, KK, X0 * KK, Y0 * KK, out.width, out.height);
  g.drawImage(cv, 0, 0);
}
const w = window as unknown as Record<string, unknown>;
w.__at = frame; w.__len = LENGTH; w.__jpg = (qq = 0.9) => out.toDataURL('image/jpeg', qq);
if (q.get('live')) { const z = performance.now(), loop = (n: number) => { frame(((n - z) / 1000) % LENGTH); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
w.__ready = true;
