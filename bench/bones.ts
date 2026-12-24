// The skeleton on a plain figure, beside the person who was recorded: ?clip=wait|reach&from=&to=&deg=
import { at, baseOf, girth, place, shot, solve, spine as bone, type Clip, type Frame, type Pose, type V3 } from '../src/ui/rig/skeleton';
import { Chain } from '../src/ui/rig/chain';

const Q = new URLSearchParams(location.search), clip = Q.get('clip') ?? 'wait', from = +(Q.get('from') ?? 28.8), to = +(Q.get('to') ?? 35.4), deg = +(Q.get('deg') ?? -20);
const F: Frame = { ground: 216, pelvis: [0, 146, 0], waist: [0, 126, 0], chest: [0, 106, 0], neck: [0, 72, 0], head: [0, 62, 2], hip: [22, 152, 0], knee: [26, 178, 3], ankle: [30, 205, 0], toe: 17, shoulder: [40, 86, 0], upper: 42, fore: 40, hand: 14,
  trunk: [[66, 20, 18], [84, 38, 30], [110, 41, 35], [135, 45, 39], [158, 44, 38], [172, 34, 30]] };
const S = 2, W = 330, H = 340, cv = document.getElementById('c') as HTMLCanvasElement, g = cv.getContext('2d')!;
const C = Math.cos((deg * Math.PI) / 180), Z = Math.sin((deg * Math.PI) / 180);
const X = (p: V3): [number, number] => [p[0] * C + p[2] * Z, p[1]], deep = (p: V3) => -p[0] * Z + p[2] * C;
const [rec, stick] = (await Promise.all([fetch(`./mocap/${clip}.json`).then((r) => r.json()), fetch(`./mocap/x-${clip}.json`).then((r) => r.json())])) as [Clip, Record<string, number[][]> & { B: [string, string][] }];
const B = baseOf(rec, from, to);

const on = (P: Pose, th: number, y: number): V3 => { const [a, b] = girth(F, y); return place(bone(P, F, y), [0, y, 0], [a * Math.sin(th), y, b * Math.cos(th)]); };
function trunk(P: Pose): [number, number][] {
  const L: [number, number][] = [], R: [number, number][] = [], T = F.trunk;
  for (let y = T[0][0]; y <= T[T.length - 1][0]; y += 4) {
    const m = bone(P, F, y), q0 = X(at(bone(P, F, y - 2))), q1 = X(at(bone(P, F, y + 2))), l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, n = [(q1[1] - q0[1]) / l, -(q1[0] - q0[0]) / l], N: V3 = [n[0] * C, n[1], n[0] * Z];
    const [a, b] = girth(F, y), th = Math.atan2(a * (m[0] * N[0] + m[3] * N[1] + m[6] * N[2]), b * (m[2] * N[0] + m[5] * N[1] + m[8] * N[2]));
    R.push(X(on(P, th, y))); L.push(X(on(P, th + Math.PI, y)));
  }
  return [...R, ...L.reverse()];
}
const path = (q: [number, number][], close = true) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); if (close) g.closePath(); };
const limb = (q: V3[], w: number, c: string) => {
  const p = q.map(X); g.beginPath(); g.moveTo(...p[0]);
  // (round the joint, not through it)
  const m = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  g.lineTo(...m(p[0], p[1], 0.62)); g.quadraticCurveTo(...p[1], ...m(p[1], p[2], 0.38)); g.lineTo(...p[2]);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke();
};
const ball = (p: V3, r: number, c: string) => { const [x, y] = X(p); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const tail = new Chain({ pts: [[0, 150, -34], [0, 152, -48], [0, 148, -60], [0, 139, -69], [0, 128, -74], [0, 116, -76], [0, 104, -75], [0, 93, -72]], firm: [17, 8], keep: 0.3 }, F.pelvis);
const tuft = new Chain({ pts: [[0, -56, 4], [2, -67, 2], [6, -77, 0], [13, -85, -3], [21, -90, -6]], firm: [22, 13], keep: 0.28 }, F.head);
const ears = [-1, 1].map((m) => new Chain({ pts: [[m * 52, -34, -4], [m * 62, -42, -6], [m * 71, -47, -9], [m * 79, -48, -12]], firm: [24, 13], keep: 0.3 }, F.head));
let was: Pose | null = null, now = -1;
function run(t: number) {
  if (t < now || !was) { was = null; now = from - 0.001; for (const c of [tail, tuft, ...ears]) (c as unknown as { past: number }).past = -1; }
  while (now < t - 1e-6) { const u = Math.min(t, now + 1 / 60), P = solve(shot(rec, u, B), F), w = was ?? P; tail.step(u, w.pelvis, P.pelvis); for (const c of [tuft, ...ears]) c.step(u, w.head, P.head); was = P; now = u; }
  return was ?? solve(shot(rec, t, B), F);
}
function figure(P: Pose) {
  const parts: [number, () => void][] = [], far = (q: V3) => deep(q);
  const arm = (q: 'r' | 'l') => () => { const w = at(P[`${q}Wrist`]), M = P[`${q}Wrist`]; limb([at(P[`${q}Shoulder`]), at(P[`${q}Elbow`]), w], 21, q === 'r' ? '#E39B2E' : '#D98A1F'); ball([w[0] + M[1] * 7, w[1] + M[4] * 7, w[2] + M[7] * 7], 11.5, '#C98A5E'); };
  const leg = (q: 'r' | 'l') => () => {
    limb([at(P[`${q}Hip`]), at(P[`${q}Knee`]), at(P[`${q}Ankle`])], 24, q === 'r' ? '#C97F1C' : '#B87216');
    const a = at(P[`${q}Ankle`]), t = at(P[`${q}Toe`]); limb([[a[0], a[1] + 3, a[2]], [(a[0] + t[0]) / 2, (a[1] + t[1]) / 2 + 3, (a[2] + t[2]) / 2], [t[0], t[1] + 3, t[2]]], 16, '#6B4A2B');
  };
  parts.push([-80, () => { const n = tail.p.length; for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(...X(tail.p[i - 1])); g.lineTo(...X(tail.p[i])); g.lineCap = 'round'; g.lineWidth = 13 - i * 1.1; g.strokeStyle = '#D98A1F'; g.stroke(); } ball(tail.p[n - 1], 8, '#6B4A2B'); }]);
  for (const q of ['r', 'l'] as const) { parts.push([-10 + far(at(P[`${q}Hip`])) * 0.1, leg(q)]); const z = far(at(P[`${q}Wrist`])) * 0.6 + far(at(P[`${q}Elbow`])) * 0.4 - far(at(P.waist)); parts.push([z, arm(q)]); }
  parts.push([0, () => {
    const T = trunk(P); path(T); g.fillStyle = '#EDA83A'; g.fill(); g.save(); path(T); g.clip();
    // the belly, the belt and the buttons lie on his front: they show how his chest turns on his hips
    path(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 2 * Math.PI; return X(on(P, Math.sin(a) * 0.72, 122 + Math.cos(a) * 32)); })); g.fillStyle = '#F8D48D'; g.fill();
    path(Array.from({ length: 25 }, (_, i) => X(on(P, -Math.PI / 2 + (deg * Math.PI) / -180 + (i / 24) * Math.PI, 142))), false); g.lineWidth = 6; g.strokeStyle = '#7A4B8C'; g.stroke(); g.restore();
    for (const y of [96, 109, 122]) ball(on(P, 0, y), 2.6, '#7A4B8C');
  }]);
  parts.push([60, () => {
    const M = P.head, h = (x: number, y: number, z: number): V3 => place(M, F.head, [x, y, z]), on3 = (a: number, b: number, r = 1): V3 => h(64 * Math.sin(a) * Math.cos(b) * r, 2 + 62 * Math.sin(b) * r, 60 * Math.cos(a) * Math.cos(b) * r);
    ears.forEach((c) => { for (let i = 1; i < c.p.length; i++) { g.beginPath(); g.moveTo(...X(c.p[i - 1])); g.lineTo(...X(c.p[i])); g.lineWidth = 17 - i * 2.6; g.lineCap = 'round'; g.strokeStyle = '#D98A1F'; g.stroke(); } });
    for (let i = 1; i < tuft.p.length; i++) { g.beginPath(); g.moveTo(...X(tuft.p[i - 1])); g.lineTo(...X(tuft.p[i])); g.lineWidth = 11 - i * 2; g.strokeStyle = '#6B4A2B'; g.stroke(); }
    const [x, y] = X(h(0, 2, 0)); g.beginPath(); g.ellipse(x, y, 64, 62, 0, 0, 7); g.fillStyle = '#EDA83A'; g.fill();
    path(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI; return X(on3(Math.sin(a) * 0.86, 0.12 + Math.cos(a) * 0.72, 1.005)); })); g.fillStyle = '#C98A5E'; g.fill();
    for (const m of [-1, 1]) { const e = on3(m * 0.36, 0.02, 1.01); const [a, b] = X(e); g.beginPath(); g.ellipse(a, b, 6.5, 10, 0, 0, 7); g.fillStyle = '#2B1B12'; g.fill(); ball(on3(m * 0.36 + 0.03, -0.05, 1.03), 2.4, '#fff'); path([X(on3(m * 0.24, -0.2, 1.02)), X(on3(m * 0.38, -0.25, 1.02)), X(on3(m * 0.52, -0.19, 1.02))], false); g.lineWidth = 5; g.strokeStyle = '#2B1B12'; g.stroke(); }
    const n = X(on3(0, 0.2, 1.12)); g.beginPath(); g.ellipse(n[0], n[1], 7, 5.5, 0, 0, 7); g.fillStyle = '#B57548'; g.fill();
    path([X(on3(-0.2, 0.42, 1.01)), X(on3(0, 0.5, 1.01)), X(on3(0.2, 0.42, 1.01))], false); g.lineWidth = 4; g.strokeStyle = '#2B1B12'; g.stroke();
  }]);
  g.fillStyle = 'rgba(40,30,20,.13)'; const pv = X(at(P.pelvis)); g.beginPath(); g.ellipse(pv[0] * 0.6, 219, 62, 9, 0, 0, 7); g.fill();
  parts.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
}
function person(t: number) {
  const i = Math.min(stick.hip.length - 1, Math.round(t * 60)), a = (-deg * 0 + deg) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), p = (k: string): [number, number] => { const q = stick[k][i]; return [(q[0] * c + q[2] * s) * 155, 216 - q[1] * 155]; };
  g.lineCap = 'round'; for (const [u, v] of stick.B) { g.beginPath(); g.moveTo(...p(u)); g.lineTo(...p(v)); g.lineWidth = 6; g.strokeStyle = /^l/.test(u + '') || /^l/.test(v) ? '#C2410C' : /^r/.test(u) || /^r/.test(v) ? '#1D4ED8' : '#333'; g.stroke(); }
  const q = p('hd'), r = p('ht'); g.beginPath(); g.arc((q[0] + r[0]) / 2, (q[1] + r[1]) / 2, 15, 0, 7); g.strokeStyle = '#333'; g.stroke();
}
function cell(t: number, ox: number, oy: number, both = true) {
  g.save(); g.setTransform(S, 0, 0, S, 0, 0); g.translate(ox, oy); g.strokeStyle = '#ddd'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 326); g.lineTo(both ? W * 2 : W, 326); g.stroke();
  g.save(); g.translate(W / 2, 110); g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(0, -100); g.lineTo(0, 216); g.stroke(); person(t); g.restore();
  g.translate(W * 1.5, 110); g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(0, -100); g.lineTo(0, 216); g.stroke(); figure(run(t)); g.restore();
}
const w = window as unknown as Record<string, unknown>;
w.__at = (t: number) => { cv.width = W * 2 * S; cv.height = H * S; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); cell(t, 0, 0); };
w.__sheet = (n: number, per: number, a = from, b = to) => { cv.width = per * W * S; cv.height = Math.ceil(n / per) * H * 2 * S; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); for (let i = 0; i < n; i++) { const t = a + ((b - a) * i) / (n - 1), x = (i % per) * W, y = Math.floor(i / per) * H * 2; g.setTransform(S, 0, 0, S, 0, 0); g.save(); g.translate(x + W / 2, y + 110); person(t); g.fillStyle = '#000'; g.fillText(t.toFixed(2), -150, -90); g.restore(); g.save(); g.translate(x + W / 2, y + H + 90); figure(run(t)); g.restore(); } };
w.__pose = (t: number) => run(t);
w.__span = [from, to];
if (!Q.get('hold')) { const t0 = performance.now(); const loop = () => { (w.__at as (t: number) => void)(from + (((performance.now() - t0) / 1000) % (to - from))); requestAnimationFrame(loop); }; loop(); }
w.__ready = true;
