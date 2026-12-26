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
const f = normalize({ ...DEFAULT, hold: 0, ...WHO[q.get('who') ?? 'man'], ...(q.get('fig') ? JSON.parse(q.get('fig')!) : {}) } as Fig), m = MOMENTS[q.get('m') ?? 'rest']({ ...dayRig(f), rtl: q.get('dir') === 'rtl' });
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
const film = record((t) => view(mover.to(t)), { from: 0, n: Math.round(m.len * 30) + 1, fps: 30, loop: false, steps: ['mood', 'head', 'hand0', 'hand1', 'top0', 'top1', 'out0', 'out1', 'ground', 'tuft'] }), player = new Player(film);
const hide = new Set((q.get('hide') ?? '').split(',')), only = q.get('only')?.split(','), edge = q.get('edge') ? N('edge', 0) : undefined;
let pick: ((name: string) => boolean) | undefined; // (only some parts, for a still with something between them)
function draw(t: number, k: number, x: number, y: number) {
  const M = q.get('film') ? player.to(t) : view(mover.to(t));
  if (night !== undefined && M.p.night !== undefined) M.p.night = night;
  // (where each lantern's glass is now: its bone's turn and place applied to where it was made)
  D.lights.forEach((L, j) => { const b = D.bones.indexOf(L.bone) * 8, T = M.T; lampAt[j][0] = T[b] * L.at[0] + T[b + 1] * L.at[1] + T[b + 2] * L.at[2] + T[b + 3]; lampAt[j][1] = T[b + 4] * L.at[0] + T[b + 5] * L.at[1] + T[b + 6] * L.at[2] + T[b + 7]; });
  const r = q.get('rim') === '0' ? 0 : (m.rim?.(t) ?? 0); let rimmed = r <= 0.003;
  D.parts.forEach((p, i) => {
    if (!shows(p, M.p) || hide.has(p.name) || (only && !only.includes(p.name)) || (pick && !pick(p.name))) return;
    lay(p, M, at[i]); brush.begin(k, x, y);
    if (!rimmed && person(p)) { rimmed = true; rimBehind(r, k, x, y, M, i); }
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
}
// ---- a warm light from behind (`Moment.rim`): his pieces drawn again in gold just behind him, nudged towards each light, before
// his own pieces go over them, so only a warm edge shows on the sides facing it (two steps each, the outer fainter, for a soft
// edge). Part of the drawing: no buffer, no blur, nothing laid over his colours; only while the rim is up (a burst's frames).
const RIM: [number, number, number] = [1, 0.84, 0.42], RIM_DIRS = [[-0.75, -0.66], [0.8, -0.6]], RIM_STEPS = [[5.5, 0.42], [3, 0.9]];
const person = (p: (typeof D.parts)[number]) => !/^(lamp|halo|bloom|floor|sole|gloom)/.test(p.name);
function rimBehind(r: number, k: number, x: number, y: number, M: ReturnType<typeof view>, from: number) {
  // (his pieces not laid yet this frame are laid now, as they will be drawn)
  D.parts.forEach((p, i) => { if (i > from && person(p) && shows(p, M.p) && !hide.has(p.name)) lay(p, M, at[i]); });
  for (const [d, op] of RIM_STEPS) for (const [lx, ly] of RIM_DIRS) {
    brush.begin(k, x + lx * d * k, y + ly * d * k);
    D.parts.forEach((p, i) => { if (i < from || !person(p) || !shows(p, M.p) || hide.has(p.name)) return; brush.part(p, pics.get(p.pic.svg)!, at[i], at[i].a, op * r, RIM); if (p.kind === 'strip' && p.other) brush.part(p, pics.get(p.other.svg)!, at[i], at[i].b!, op * r, RIM); });
  }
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
// (what the phone does each frame: read the recorded film at t, lay the pieces that show; plus how many pieces it draws,
// the rim's extra copies counted; average and worst over the whole moment at 60 fps)
w.__play = () => { const n = Math.round(m.len * 60), ms: number[] = []; let drawn = 0, most = 0; player.to(0);
  for (let i = 0; i <= n; i++) { const t = i / 60, a = performance.now(), M = player.to(t); let c = 0, mine = 0;
    D.parts.forEach((p, j) => { if (!shows(p, M.p)) return; const lampN = /^(?:lamp|halo|bloom)(\d+)(?:day)?$/.exec(p.name)?.[1]; if (lampN !== undefined && (M.p[`fade${lampN}`] ?? 1) <= 0.002) return; lay(p, M, at[j]); c++; if (person(p)) mine++; });
    ms.push(performance.now() - a); const r = m.rim?.(t) ?? 0; if (r > 0.003) c += 4 * mine; drawn += c; most = Math.max(most, c); }
  ms.sort((x, y) => x - y); return { avgMs: +(ms.reduce((s2, v) => s2 + v, 0) / ms.length).toFixed(3), p95Ms: +ms[Math.floor(ms.length * 0.95)].toFixed(3), worstMs: +ms[ms.length - 1].toFixed(3), drawsAvg: Math.round(drawn / (n + 1)), drawsMost: most }; };
w.__drawMs = (t: number, reps: number) => { const a = performance.now(); for (let i = 0; i < reps; i++) (w.__at as (t: number) => void)(t); gl.finish(); return (performance.now() - a) / reps; };
w.__ready = true;
