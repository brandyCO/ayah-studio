// The everyday people acting their moments on the skeleton, drawn as a phone draws them: textures once, then only the
// points move. ?m= the moment (rest, five, …), ?who=man|woman|boy|girl, ?k= pixels a unit, ?w ?h ?x ?y the frame and where
// they stand in it, ?edge= the screen's bottom edge (units, a line is drawn), ?live=1 its own clock. __at(t) one frame,
// __sheet(times, per), __time(n) the cost of a frame, __film / __pack for the phone.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { dayDrawing, dayRig, setInk } from '../src/ui/costumes/everydayRig';
import { DayMover, planOf } from '../src/ui/costumes/everydayAct';
import { MOMENTS } from '../src/ui/costumes/everydayMoments';
import { lay, laid, see, shows } from '../src/ui/rig/mesh';
import { Player, record } from '../src/ui/rig/film';
import { pack } from '../src/ui/rig/pack';
import { Painter, texture } from '../src/ui/rig/webgl';
import { LIGHT, lightAt } from '../src/ui/costumes/lanternArt';
setAnime(true); setClean(false); setInk(new URLSearchParams(location.search).get('ink') === '1');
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
const plan = planOf(m), t0 = performance.now(), D = await dayDrawing(f, plan.faces, plan.hands, m.lamps ?? []), cutMs = performance.now() - t0;
const pics = new Map<string, WebGLTexture>(); let px = 0;
for (const p of D.parts) for (const c of [p.pic, p.kind === 'strip' ? p.other : undefined]) if (c && !pics.has(c.svg)) { const t = await texture(gl, c, KK * 1.15); pics.set(c.svg, t.t); px += t.w * t.h; }
// (how much a lantern's light shows on each piece: its own lightness, so light on a dark hijab is a warm sheen, not a patch;
//  none on the lanterns, the shadows, the shades and the gloom inside the hood)
const unlit = (p: (typeof D.parts)[number]) => /^(lamp|halo|bloom|floor|sole|gloom)/.test(p.name) || (p.kind === 'strip' && !!p.shade), lightness: Record<string, number> = {};
if (D.lights.length) { const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', { willReadFrequently: true })!;
  for (const p of D.parts) { if (unlit(p) || lightness[p.name] !== undefined) continue; const [x, y, w2, h2] = p.pic.box, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w2} ${h2}" width="24" height="24" preserveAspectRatio="none">${p.pic.svg}</svg>`)}`; await im.decode(); g.clearRect(0, 0, 24, 24); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 24, 24).data; let Y = 0, A = 0; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; Y += a * (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; A += a; }
    lightness[p.name] = +(0.3 + 0.7 * (A ? Y / A : 1)).toFixed(2); } }
const glowA = D.parts.map((p) => new Float32Array((p.cols + 1) * (p.rows + 1))), lampAt = D.lights.map(() => [0, 0]);
let night: number | undefined = q.get('night') ? N('night', 1) : undefined;
const drawMs = performance.now() - t0 - cutMs, mover = new DayMover(D.rig, m), at = D.parts.map(laid);
let seen: ReturnType<typeof see> | undefined; const view = (M: typeof mover.moved) => (seen = see(M, D.rests, 1, 0, seen));
const film = record((t) => view(mover.to(t)), { from: 0, n: Math.round(m.len * 30) + 1, fps: 30, loop: false, steps: ['mood', 'head', 'hand0', 'hand1', 'top0', 'top1', 'out0', 'out1', 'ground'] }), player = new Player(film);
const hide = new Set((q.get('hide') ?? '').split(',')), only = q.get('only')?.split(','), edge = q.get('edge') ? N('edge', 0) : undefined;
let pick: ((name: string) => boolean) | undefined; // (only some parts, for a still with something between them)
function draw(t: number, k: number, x: number, y: number) {
  const M = q.get('film') ? player.to(t) : view(mover.to(t));
  if (night !== undefined && M.p.night !== undefined) M.p.night = night;
  // (where each lantern's glass is now: its bone's turn and place applied to where it was made)
  D.lights.forEach((L, j) => { const b = D.bones.indexOf(L.bone) * 8, T = M.T; lampAt[j][0] = T[b] * L.at[0] + T[b + 1] * L.at[1] + T[b + 2] * L.at[2] + T[b + 3]; lampAt[j][1] = T[b + 4] * L.at[0] + T[b + 5] * L.at[1] + T[b + 6] * L.at[2] + T[b + 7]; });
  D.parts.forEach((p, i) => {
    if (!shows(p, M.p) || hide.has(p.name) || (only && !only.includes(p.name)) || (pick && !pick(p.name))) return;
    lay(p, M, at[i]); brush.begin(k, x, y);
    // (a lantern's pieces are drawn at its opacity, `fade{i}`, as it goes)
    const lampN = /^(?:lamp|halo|bloom)(\d+)(?:day)?$/.exec(p.name)?.[1], op = lampN === undefined ? 1 : (M.p[`fade${lampN}`] ?? 1);
    if (op <= 0.002) return;
    brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, op, p.kind === 'strip' ? p.shade?.tint : undefined);
    if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, 1);
    // (the lanterns' warm light laid over the piece, in its own shape, strongest nearest the glass)
    if (!D.lights.length || unlit(p)) return;
    const a = glowA[i], xy = at[i].xy, s2 = (lightness[p.name] ?? 1) * LIGHT.most * (M.p.night === 0 ? LIGHT.day : 1); let most = 0;
    for (let v = 0; v < a.length; v++) { let l = 0; D.lights.forEach((L, j) => { const g = M.p[L.glow] ?? 0; if (g > 0) l += lightAt(Math.hypot(xy[v * 2] - lampAt[j][0], xy[v * 2 + 1] - lampAt[j][1]), L.reach, g); }); a[v] = Math.min(1, l) * s2; if (a[v] > most) most = a[v]; }
    if (most > 0.004) brush.part(p, pics.get(p.pic.svg)!, at[i], a, 1, D.lights[0].tint);
  });
  rimPass(t, k, x, y, M);
}
// ---- a warm light from behind (`Moment.rim`): the whole silhouette drawn flat into a buffer, the same silhouette moved away from
// the light taken out of it, so only a band along the outline facing the light is left; laid over him softened. His own colours
// lifted a little the same way (one flat silhouette added), so overlaps never brighten twice and nothing is washed over him.
const RIM: [number, number, number] = [1, 0.86, 0.5], LIFT: [number, number, number] = [0.1, 0.075, 0.03], RIM_DIRS = [[-0.75, -0.66], [0.8, -0.6]];
const person = (p: (typeof D.parts)[number]) => !/^(lamp|halo|bloom|floor|sole|gloom)/.test(p.name);
const fb = gl.createFramebuffer()!, fbTex = gl.createTexture()!; let fbW = 0, fbH = 0;
const cProg = (() => { const sh = (t: number, src: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, src); gl.compileShader(o); return o; }, pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 U;void main(){U=p*.5+.5;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 U;uniform sampler2D t;uniform vec2 d;uniform float a;void main(){vec4 c=vec4(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)c+=texture2D(t,U+vec2(float(i),float(j))*d);gl_FragColor=c*(a/25.);}'));
  gl.linkProgram(pr); return pr; })(), quad = gl.createBuffer()!;
gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
function silhouette(M: ReturnType<typeof view>, k: number, x: number, y: number, c: [number, number, number], erase = false) {
  brush.begin(k, x, y); if (erase) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
  D.parts.forEach((p, i) => { if (!person(p) || !shows(p, M.p) || hide.has(p.name)) return; brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, 1, c); if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, 1, c); });
}
function lay2(amount: number, blur: number, add: boolean) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); const sc = gl.isEnabled(gl.SCISSOR_TEST); gl.useProgram(cProg); gl.blendFunc(gl.ONE, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbTex); gl.uniform1i(gl.getUniformLocation(cProg, 't'), 0); gl.uniform2f(gl.getUniformLocation(cProg, 'd'), blur / fbW, blur / fbH); gl.uniform1f(gl.getUniformLocation(cProg, 'a'), amount);
  const pl = gl.getAttribLocation(cProg, 'p'); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(pl);
  if (sc) gl.enable(gl.SCISSOR_TEST);
}
function rimPass(t: number, k: number, x: number, y: number, M: ReturnType<typeof view>) {
  const r = m.rim?.(t) ?? 0; if (r <= 0.003) return;
  if (fbW !== cv.width || fbH !== cv.height) { fbW = cv.width; fbH = cv.height; gl.bindTexture(gl.TEXTURE_2D, fbTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fbW, fbH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbTex, 0); }
  const fresh = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const sc = gl.isEnabled(gl.SCISSOR_TEST); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (sc) gl.enable(gl.SCISSOR_TEST); };
  // (his colours lifted: warm, a little)
  fresh(); silhouette(M, k, x, y, LIFT); lay2(r, 0.5, true);
  // (the rims: a band 4.5 units deep along the edges facing each light, softened by about a unit)
  for (const [lx, ly] of RIM_DIRS) { const d = 4.5 * k; fresh(); silhouette(M, k, x, y, RIM); silhouette(M, k, x - lx * d, y - ly * d, RIM, true); lay2(0.9 * r, 0.45 * k, false); }
  brush.begin(k, x, y);
}
const bg = (q.get('bg')?.match(/../g)?.map((h) => parseInt(h, 16) / 255) ?? [1, 1, 1]) as [number, number, number];
const size = (w: number, h: number) => { cv.width = w; cv.height = h; };
// (the screen's edge: below it nothing shows, as on the phone)
const cut = (x: number, y: number) => { if (edge === undefined) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(x * KK, cv.height - (y + edge) * KK, W * KK, (edge + Y0) * KK); };
const w = window as unknown as Record<string, unknown>;
w.__at = (t: number) => { if (cv.width !== W * KK) size(W * KK, H * KK); gl.disable(gl.SCISSOR_TEST); brush.begin(KK, 0, 0, bg); cut(0, Y0); draw(t, KK, X0 * KK, Y0 * KK); gl.disable(gl.SCISSOR_TEST); };
w.__sheet = (ts: number[], per: number) => { size(per * W * KK, Math.ceil(ts.length / per) * H * KK); gl.disable(gl.SCISSOR_TEST); brush.begin(KK, 0, 0, bg); ts.forEach((t, i) => { const gx = (i % per) * W, gy = Math.floor(i / per) * H; cut(gx, gy + Y0); draw(t, KK, (gx + X0) * KK, (gy + Y0) * KK); gl.disable(gl.SCISSOR_TEST); }); };
w.__time = (n: number) => { let a = performance.now(); mover.to(0); for (let i = 1; i <= n; i++) mover.to((i / 60) % m.len); const solveMs = (performance.now() - a) / n; a = performance.now(); for (let i = 0; i < n; i++) { const M = view(mover.moved); D.parts.forEach((p, j) => lay(p, M, at[j])); } return { solveMs, layMs: (performance.now() - a) / n, parts: D.parts.length, points: at.reduce((s, q) => s + q.a.length, 0), megapixels: +(px / 1e6).toFixed(2), cutMs: Math.round(cutMs), drawMs: Math.round(drawMs) }; };
w.__night = (v?: number) => { night = v; }; w.__light = () => ({ ...LIGHT, lamps: D.lights, parts: lightness }); w.__bg = (r: number, g: number, b2: number) => { bg[0] = r; bg[1] = g; bg[2] = b2; }; w.__only = (pre: string | null) => { pick = pre ? (n: string) => n.startsWith(pre) : undefined; }; w.__m = m; w.__film = film; w.__pack = () => pack(D.parts, film); w.__mover = mover; w.__len = m.len; w.__ticks = m.ticks ?? []; w.__drawing = D;
if (q.get('live')) { const z = performance.now(), loop = (n: number) => { (w.__at as (t: number) => void)(((n - z) / 1000) % (m.len + 0.6)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
w.__rest = D.rig.rest;
// (where bones are at t, picture units: for checking that hands and what they hold keep together)
w.__bones = (t: number, names: string[]) => { const M = view(mover.to(t)); return names.map((nm) => { const i = D.bones.indexOf(nm), b = i * 8, T = M.T, r = D.rests[i]; return i < 0 ? null : [T[b] * r[0] + T[b + 1] * r[1] + T[b + 2] * r[2] + T[b + 3], T[b + 4] * r[0] + T[b + 5] * r[1] + T[b + 6] * r[2] + T[b + 7]].map((v) => Math.round(v * 10) / 10); }); };
w.__rot = (t: number, names: string[]) => { const M = view(mover.to(t)); return names.map((nm) => { const i = D.bones.indexOf(nm), b = i * 8, T = M.T; return i < 0 ? null : Math.round(Math.atan2(T[b + 4], T[b]) * 180 / Math.PI); }); };
w.__ready = true;
