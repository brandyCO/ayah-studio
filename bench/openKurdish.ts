// The Kurdish outfit's opening (owner 2026-12-24, "great and unique, continue"): a cloth bundle tied in a knot, the way
// clothes are carried to a gathering. It hops by itself, one tap loosens the knot, the cloth falls open and the wearer
// leaps up from it, trousers (or skirt) filling with air on the way down. Then the outfit's own move: hands on the sash,
// a little taller, a hand on the heart and a bow of greeting, a full turn with the fringe flying. Always the same, no
// countdown, no sound.
import { type Xp } from '../src/ui/figure';
import { F, TAU, arm, at, blend, dust, io, mix, n, out, pair, press, ring, seg, spr, springArms, words, type Arms } from './openKit';
import { kurdish } from '../src/ui/costumes/kurdish';
import { mass, poly, type P2, type P3 } from '../src/ui/costume3d';
const K = 2.72, CX = 540, GY = 1398, CY = GY - 216 * K, HER = F.body % 2 === 1, KID = F.body > 1;

// ---- the clock (seconds)
const DROP = 0.3, WIG = 0.62, HOP = 1.02, HOPS = 0.34, TAP = 1.72, GO = 2.08, JUMP = GO + 0.1, G = 2300, TOP = -112;
const V0 = Math.sqrt(-2 * G * TOP), LAND = JUMP + (2 * V0) / G, PROUD = LAND + 0.62, SALAM = PROUD + 1, RISE = SALAM + 1.05, TURN = SALAM + 1.62, TURNS = 1.3, GLAD = TURN + TURNS + 0.1;
const END = GLAD + 1.35;

// ---- arms
const S: P3 = HER ? [39, 84, 0] : [43, 86, 0], w = HER ? 0.92 : 1;
const A = (e: P3, h: P3, hand?: 'wave' | 'palm') => pair(arm(S, [e[0] * w, e[1], e[2]], [h[0] * w, h[1], h[2]], hand));
const TUCK = A([62, 116, 10], [28, 128, 42]), UPARMS = A([84, 62, 4], [98, 16, 10], 'wave'), WIDE = A([90, 80, 4], [126, 52, 12], 'wave'), BRACE = A([80, 112, 8], [108, 138, 20], 'wave'), OPEN = A([76, 116, 4], [92, 150, 18], 'wave');
const SASH = A([80, 110, -4], [47, 126, 42]), OUT = A([78, 112, 0], [104, 142, 10]);
const HEART: Arms = [arm([-S[0], S[1], S[2]], [-72 * w, HER ? 113 : 117, 20], [0, HER ? 102 : 107, 47], 'heart', HER ? -0.12 : -0.16), arm(S, [68 * w, 118, -2], [72 * w, 154, 10])];
const ARMS: [number, Arms, number][] = [[0, TUCK, 1], [JUMP - 0.02, UPARMS, 3.6], [JUMP + 0.26, WIDE, 3.2], [LAND - 0.03, BRACE, 4.4], [LAND + 0.26, OPEN, 2.4], [PROUD, SASH, 2.7], [SALAM, HEART, 2.6], [RISE + 0.3, OPEN, 2.2], [TURN + 0.06, OUT, 2.6], [GLAD - 0.12, SASH, 2.6]];
const XPS: [number, Xp][] = [[0, 'excited'], [LAND + 0.3, 'happy'], ...(HER || KID ? [] : [[PROUD + 0.12, 'set'], [SALAM - 0.1, 'happy']] as [number, Xp][]), [SALAM + 0.14, 'thanks'], [RISE + 0.12, 'happy'], [GLAD + 0.22, 'laugh'], [GLAD + 1.05, 'happy']];

// ---- the body
const yAt = (t: number) => { if (t <= JUMP) return -14 * (1 - seg(t, GO + 0.03, JUMP)); if (t < LAND) { const s = t - JUMP; return -V0 * s + (G * s * s) / 2; } return t > TURN && t < TURN + TURNS ? -4 * Math.abs(Math.sin(((t - TURN) / TURNS) * TAU * 1.5)) : 0; };
function sqAt(t: number): number {
  if (t < JUMP) return mix(0.6, 0.7, seg(t, GO, JUMP));
  if (t < LAND) { const s = (t - JUMP) / (LAND - JUMP); return 1 + 0.12 * Math.abs(1 - 2 * s) * seg(t, JUMP, JUMP + 0.05) - 0.3 * (1 - seg(t, JUMP, JUMP + 0.05)); }
  let v = 1 - 0.25 * ring(t - LAND, 2.5, 0.25);
  // a little taller, as the words say; pressed before the turn; two glad bounces at the end
  v += 0.05 * Math.min(1.1, spr(t - PROUD, 2, 0.55)) * (1 - io(seg(t, SALAM - 0.1, SALAM + 0.15)));
  v -= 0.05 * Math.sin(seg(t, TURN - 0.18, TURN + 0.05) * Math.PI);
  if (t > GLAD) v += 0.045 * Math.sin((t - GLAD) * TAU * 2.6) * (1 - seg(t, GLAD + 0.55, GLAD + 0.85)) * seg(t, GLAD, GLAD + 0.08);
  return v + 0.01 * Math.sin((t - LAND) * TAU * 0.5) * seg(t, LAND + 0.5, LAND + 0.9);
}
const REST_DEG = 28, DEGS: number[] = [];
function degAt(t: number): number {
  if (t < TURN - 0.24) return mix(4, REST_DEG, io(seg(t, JUMP + 0.1, LAND))) + 1.6 * Math.sin((t - LAND) * TAU * 0.34) * seg(t, LAND + 0.4, LAND + 1);
  if (!DEGS.length) {
    let x = degAt(TURN - 0.241), v = 0;
    const f = TAU * 2.8;
    for (let u = TURN - 0.24; u < END + 0.3; u += 1 / 240) { const to = REST_DEG - 17 * io(seg(u, TURN - 0.24, TURN - 0.1)) * (1 - io(seg(u, TURN - 0.02, TURN + 0.1))) + 360 * io(seg(u, TURN - 0.04, TURN + TURNS - 0.32)); v += (f * f * (to - x) - 2 * 0.62 * f * v) / 240; x += v / 240; DEGS.push(x); }
  }
  const i = Math.max(0, Math.min(DEGS.length - 2, (t - TURN + 0.24) * 240)), j = Math.floor(i);
  return mix(DEGS[j], DEGS[j + 1], i - j);
}
const bowAt = (t: number) => 0.94 * (Math.min(1.08, spr(t - SALAM - 0.12, 1.7, 0.66)) - Math.min(1.04, spr(t - RISE, 1.8, 0.62))) * (t > SALAM ? 1 : 0) - 0.12 * Math.sin(Math.PI * seg(t, SALAM - 0.06, SALAM + 0.14));
// the cloth, the fringe and the sash's ends come after him
const DT = 1 / 240, N = Math.ceil((END + 0.2) / DT), lag = { puff: [] as number[], fringe: [] as number[], sway: [] as number[] };
{
  const st = { puff: [0, 0], fringe: [0, 0], sway: [0, 0] };
  const run = (k: keyof typeof st, to: number, f: number, z: number) => { const s = st[k], o = TAU * f; s[1] += (o * o * (to - s[0]) - 2 * z * o * s[1]) * DT; s[0] += s[1] * DT; lag[k].push(s[0]); };
  const lim = (x: number, m: number) => Math.max(-m, Math.min(m, x));
  for (let i = 0; i <= N; i++) {
    const t = i * DT, vy = t < JUMP + 0.02 ? 0 : (yAt(t) - yAt(t - DT)) / DT, vr = t < JUMP + 0.02 ? 0 : (degAt(t) - degAt(t - DT)) / DT, vb = (bowAt(t) - bowAt(t - DT)) / DT;
    run('puff', (vy > 0 ? lim(vy / 520, 1.1) : lim(vy / 3600, 0.16)) + lim(Math.abs(vr) / 720, 0.75), 2.7, 0.34);
    run('fringe', lim(-vr / 430, 1) + lim(vb * 0.08, 0.3), 1.7, 0.17);
    run('sway', lim(-vr / 60, 9), 1.9, 0.2);
  }
}
const lagAt = (k: keyof typeof lag, t: number) => { const x = Math.max(0, Math.min(N - 1, t / DT)), i = Math.floor(x); return mix(lag[k][i], lag[k][i + 1], x - i); };
function wearer(t: number): string {
  const step = t > TURN && t < TURN + TURNS ? ((t - TURN) / TURNS) * TAU * 1.5 : -1, lift = (i: number) => (step < 0 ? 0 : -10 * Math.max(0, Math.sin(step + i * Math.PI)));
  const s = seg(t, JUMP, LAND), kick = t > JUMP && t < LAND ? Math.sin(Math.PI * Math.min(1, s * 1.08)) ** 0.8 : 0;
  const bow = bowAt(t), chin = -4 * Math.min(1, spr(t - PROUD, 2, 0.6)) * (1 - io(seg(t, SALAM - 0.1, SALAM + 0.15)));
  const g = kurdish(F, degAt(t), {
    xp: at(XPS, t), arms: springArms(ARMS, t), sq: sqAt(t), bow, puff: Math.max(0, lagAt('puff', t)), sway: lagAt('sway', t), fringe: lagAt('fringe', t),
    head: { tilt: chin + 2 * Math.max(0, bow) - 4 * ring(t - LAND - 0.03, 2.3, 0.3) * seg(t, LAND, LAND + 0.05) + (t > GLAD ? 4 * Math.sin((t - GLAD) * TAU * 1.3) * (1 - seg(t, GLAD + 0.6, GLAD + 0.95)) : 0) },
    feet: kick > 0.001 ? [[-15 * kick, -24 * kick, 8 * kick], [15 * kick, -14 * kick, 4 * kick]] : [[0, lift(0), 0], [0, lift(1), 0]],
  });
  // (he springs up from nothing as the cloth falls)
  const k = 0.42 + 0.58 * Math.min(1.04, spr(t - GO + 0.03, 3.4, 0.62));
  return `<g transform="translate(0 ${n(yAt(t) + (KID ? 30 : 0))}) translate(0 214) scale(${n(k)}) translate(0 -214)">${g}</g>`;
}

// ---- the bundle: one square cloth, each place on it `s` from its middle (0) to its edge (1), gathered to a knot
const TEAL = '#1F8F88', DEEPT = '#13606A', CREAM = '#FFF3DC', GOLD = '#FFC94D', RED = '#D23F4E', INNER = '#0F4A55';
const SHUT: [number, number, number][] = [[0, 0, 215], [0.2, 52, 214.6], [0.31, 82, 206], [0.42, 100, 186], [0.54, 104, 158], [0.65, 92, 127], [0.75, 62, 101], [0.83, 30, 86], [0.88, 15, 79], [1, 11, 70]];
const curveAt = (s: number): [number, number] => {
  let i = 1; while (i < SHUT.length - 1 && SHUT[i][0] < s) i++;
  const P = [i - 2, i - 1, i, i + 1].map((j) => (j < 0 ? [-SHUT[1][0], -SHUT[1][1], SHUT[1][2]] : SHUT[Math.min(SHUT.length - 1, j)])), t = Math.max(0, Math.min(1, (s - P[1][0]) / (P[2][0] - P[1][0]))), h = P[2][0] - P[1][0];
  const cr = (k: number) => { const a = ((P[2][k] - P[0][k]) / (P[2][0] - P[0][0] || 1)) * h, b = ((P[3][k] - P[1][k]) / (P[3][0] - P[1][0] || 1)) * h; return (2 * t ** 3 - 3 * t * t + 1) * P[1][k] + (t ** 3 - 2 * t * t + t) * a + (3 * t * t - 2 * t ** 3) * P[2][k] + (t ** 3 - t * t) * b; };
  return [cr(1), cr(2)];
};
const hopY = (t: number) => { const s = (t - HOP) / HOPS; return s > 0 && s < 1 ? -150 * s * (1 - s) : 0; };
function cloth(t: number): { back: string; front: string } {
  const open = t < GO - 0.05 ? 0 : spr(t - GO + 0.05, 1.55, 0.5), loose = io(seg(t, TAP + 0.06, GO)), E = 0.185, R = 176;
  let bs = 1, rot = 0, dy = hopY(t);
  if (t < DROP) { const k = t / DROP; dy = -300 * (1 - k * k); bs = 1.08; }
  else bs = 1 - 0.2 * ring(t - DROP, 3, 0.24);
  rot = 5 * Math.sin((t - WIG) * TAU * 3.2) * Math.sin(Math.PI * seg(t, WIG, WIG + 0.36)) + 5 * Math.sin(Math.PI * seg(t, HOP, HOP + HOPS)) - 4 * ring(t - HOP - HOPS, 2.6, 0.2) * seg(t, HOP + HOPS, HOP + HOPS + 0.05);
  bs -= 0.17 * Math.sin(Math.PI * seg(t, HOP - 0.16, HOP + 0.03)) - 0.08 * Math.sin(Math.PI * seg(t, HOP, HOP + HOPS)) + 0.17 * ring(t - HOP - HOPS, 3, 0.22) * (t > HOP + HOPS ? 1 : 0);
  bs -= 0.12 * ring(t - TAP, 4, 0.2) * (t > TAP ? 1 : 0) + 0.2 * io(seg(t, GO - 0.2, GO - 0.06)) * (1 - seg(t, GO - 0.03, GO + 0.05));
  if (t > TAP + 0.12 && t < GO) rot += 2 * Math.sin(t * TAU * 11) * seg(t, TAP + 0.12, GO - 0.1);
  const stir = 0.08 * Math.abs(Math.sin((t - WIG) * TAU * 1.6)) * Math.sin(Math.PI * seg(t, WIG, WIG + 0.4)) + 0.1 * Math.sin(Math.PI * seg(t, TAP + 0.06, TAP + 0.32));
  const P = (s: number): [number, number, number] => {
    const [r0, y] = curveAt(s), r = r0 * (1 + stir * Math.exp(-(((s - 0.5) / 0.16) ** 2))) + loose * 17 * seg(s, 0.62, 0.88), k = Math.max(0, open * 1.25 - (1 - s) * 0.3 * (1 - Math.min(1, open))), kk = Math.min(k, 1.05);
    const up = Math.sin(Math.PI * Math.min(1, kk)) * 16 * s, yy = 214 - (214 - y) * bs, rr = r * (1 + (1 - bs) * 0.42), jump = t > LAND ? 12 * s ** 3 * Math.max(0, Math.sin((t - LAND) * TAU * 2.6)) * Math.exp(-(t - LAND) * 6) : 0;
    return [mix(rr, R * s, kk), Math.min(216, mix(yy, 214, Math.min(1, kk)) - up - jump), Math.min(1, kk)];
  };
  // (lying open it is a square with a corner towards us)
  const pt = (s: number, a: number): P2 => { const [r, y, k] = P(s), q = r * mix(1, 1.02 / (Math.abs(Math.sin(a)) + Math.abs(Math.cos(a))) ** 0.94, k); return [q * Math.sin(a), y + E * q * Math.cos(a)]; };
  const bands: [number, number, string][] = [[0, 0.4, TEAL], [0.4, 0.425, GOLD], [0.425, 0.62, CREAM], [0.62, 0.645, GOLD], [0.645, 0.84, RED], [0.84, 0.965, TEAL], [0.965, 1, GOLD]];
  const arcF = (s: number, a: number, b: number, m = 36) => Array.from({ length: m + 1 }, (_, i) => pt(s, mix(a, b, i / m)));
  const dark = (c: string) => blend(c, INNER, 0.84 * (1 - Math.min(1, open * 1.5)));
  const diamond = (s: number, a: number, ds: number, da: number) => poly([pt(s - ds, a), pt(s, a + da), pt(s + ds, a), pt(s, a - da)]);
  const Q = Math.PI / 2, M = 16;
  let back = '';
  if (open > 0.8) back += `<path d="${poly(arcF(1, 0, TAU, 80).map(([x, y]) => [x, y + 4.5 * seg(open, 0.8, 1)] as P2))}" fill="#A8622A"/>`;
  for (const [, s1, c] of bands.slice().reverse()) back += `<path d="${poly(arcF(s1, 0, TAU, 80))}" fill="${dark(c)}"/>`;
  if (open > 0.05) for (let i = 0; i < M; i++) { const a = ((i + 0.5) * TAU) / M; back += `<path d="${diamond(0.523, a, 0.066, 0.12)}" fill="${dark(i % 2 ? TEAL : RED)}"/><path d="${diamond(0.742, a, 0.045, 0.06)}" fill="${dark(CREAM)}"/>`; }
  if (open > 0.05) for (let i = 0; i < 8; i++) back += `<path d="${diamond(0.24, (i * TAU) / 8, 0.09, 0.22)}" fill="${dark(i % 2 ? GOLD : CREAM)}"/>`;
  // seen from outside: the near side while it stands
  let wall = '', stand = false, front = '';
  for (const [s0, s1, c] of bands) { const m = Math.max(1, Math.round((s1 - s0) / 0.02)); for (let i = 0; i < m; i++) { const a = mix(s0, s1, Math.max(0, i - 0.6) / m), b = mix(s0, s1, (i + 1) / m), pa = P(a), pb = P(b); if (pb[1] + E * pb[0] < pa[1] + E * pa[0] - 0.05) { stand = true; wall += `<path d="${poly([...arcF(b, -Q, Q, 20), ...arcF(a, Q, -Q, 20)])}" fill="${c}" stroke="${c}" stroke-width=".6"/>`; } } }
  if (stand) {
    for (let i = -4; i < 4; i++) { const a = ((i + 0.5) * TAU) / M; wall += `<path d="${diamond(0.523, a, 0.066, 0.12)}" fill="${i % 2 ? TEAL : RED}"/><path d="${diamond(0.742, a, 0.045, 0.06)}" fill="${CREAM}"/>`; }
    // every fold runs up into the knot
    for (const [a, s0, wd] of [[-1.16, 0.5, 5], [-0.78, 0.6, 6.5], [-0.4, 0.46, 6], [0.02, 0.6, 6], [0.4, 0.5, 7], [0.82, 0.58, 6], [1.2, 0.48, 5]]) { const p = pt(0.9, a), e = pt(s0, a * 0.94), m = pt(0.72, a); wall += `<path d="M${n(p[0] - 2)},${n(p[1])}Q${n(m[0] - wd)},${n(m[1])} ${n(e[0])},${n(e[1])}Q${n(m[0] + wd)},${n(m[1] + 2)} ${n(p[0] + 2)},${n(p[1])}Z" fill="#2B0F3A" fill-opacity=".2"/>`; }
    const steps = Array.from({ length: 27 }, (_, i) => i * 0.03), edge = [...arcF(1, -Q, Q, 16), ...steps.map((d) => pt(1 - d, Q)), ...arcF(0.22, Q, -Q, 20), ...steps.map((d) => pt(0.22 + d, -Q))];
    front = mass([poly(edge)], { c: TEAL, sh: '#2B0F3A', op: 0.32 }, { dx: -12, dy: -6, inner: wall });
  }
  // the knot and the four corners of the cloth standing out of it: they flop after every hop, and droop as it loosens
  const kn = 1 - seg(t, GO - 0.07, GO - 0.02);
  if (kn > 0) {
    const [, y0] = P(0.93), fl = 9 * ring(t - DROP, 2.4, 0.16) * seg(t, DROP, DROP + 0.04) + 11 * ring(t - HOP - HOPS, 2.6, 0.18) * (t > HOP + HOPS ? 1 : 0) - 12 * Math.sin(Math.PI * seg(t, HOP, HOP + HOPS)) + 8 * ring(t - TAP, 3, 0.2) * (t > TAP ? 1 : 0) + 34 * loose;
    const ear = (d: number, a: number, L: number, W: number, lit: boolean) => {
      const c = lit ? TEAL : DEEPT, m = `rotate(${n(d * (a + fl * (lit ? 1 : 0.7)))} 0 ${n(y0)}) translate(0 ${n(y0)}) scale(${d * kn} ${kn})`;
      return `<g transform="${m}">` + mass([`M-4,3C${-W * 1.05},${-L * 0.42} ${-W * 0.62},${-L * 0.86} ${W * 0.16},${-L}C${W * 0.92},${-L * 0.72} ${W * 0.9},${-L * 0.3} 6,3Z`], { c, sh: '#2B0F3A', op: 0.3 }, { dx: d * -3, dy: -2, inner: `<path d="M${-W * 0.74},${-L * 0.62}C${-W * 0.5},${-L * 0.86} ${-W * 0.1},${-L * 0.96} ${W * 0.16},${-L}C${W * 0.7},${-L * 0.8} ${W * 0.84},${-L * 0.56} ${W * 0.78},${-L * 0.36}" fill="none" stroke="${GOLD}" stroke-width="7"/><path d="M0,0Q${W * 0.02},${-L * 0.34} ${W * 0.12},${-L * 0.62}" fill="none" stroke="#2B0F3A" stroke-opacity=".25" stroke-width="3.4" stroke-linecap="round"/>` }) + '</g>';
    };
    front += ear(-1, 24, 47, 21, false) + ear(1, 24, 47, 21, false) + ear(-1, 62, 56, 25, true) + ear(1, 62, 56, 25, true)
      + `<g transform="translate(0 ${n(y0)}) scale(${n(kn * (1 + 0.16 * loose))} ${n(kn * (1 - 0.12 * loose))})">` + mass([`M-19,0C-19,-12 -9,-14 0,-14C10,-14 19,-11 19,0C19,11 9,14 0,14C-10,14 -19,11 -19,0Z`], { c: TEAL, sh: '#2B0F3A', op: 0.32 }, { dx: -4, dy: -4, inner: '<path d="M-15,-6Q-2,-2 6,12M-6,-13Q6,-6 14,6" fill="none" stroke="#2B0F3A" stroke-opacity=".3" stroke-width="3.2" stroke-linecap="round"/>' }) + '</g>';
  }
  const g = (x: string) => (x ? `<g transform="translate(0 ${n(dy)}) rotate(${n(rot)} 0 214)">${x}</g>` : '');
  return { back: g(back), front: g(front) };
}

// ---- the place: warm evening in the mountains
const PEAKS = 'M0,1296L118,1168Q150,1136 184,1170L300,1290L430,1120Q466,1076 504,1120L640,1284L770,1140Q804,1104 840,1140L1080,1330V1920H0Z', SNOW = 'M388,1175L430,1120Q466,1076 504,1120L548,1173L520,1186L492,1166L462,1192L430,1166ZM742,1171L770,1140Q804,1104 840,1140L876,1168L846,1184L818,1164L790,1188ZM92,1197L118,1168Q150,1136 184,1170L208,1195L180,1206L152,1190L124,1210Z';
const scene = (sky: string, sun: string, peak: string, snow: string, land: string, r: number) => `<rect width="1080" height="1920" fill="${sky}"/>` + (r > 0 ? `<circle cx="${CX}" cy="955" r="${n(r)}" fill="${sun}"/>` : '') + `<path d="${PEAKS}" fill="${peak}"/><path d="${SNOW}" fill="${snow}"/><path d="M0,1392C220,1318 420,1322 620,1346S950,1410 1080,1368V1920H0Z" fill="${land}"/>`;
/** Petals drifting down behind him, each on its own slow path, never behind the words. */
const PETALS = Array.from({ length: 11 }, (_, i) => ({ x: (i * 397) % 1080, v: 105 + ((i * 37) % 60), at: (i * 211) % 1500, r: 11 + ((i * 5) % 8), c: ['#FFE6BE', '#FFD0A0', '#FFF3DC'][i % 3] }));
const petals = (t: number) => PETALS.map((p, i) => { const y = ((p.at + p.v * (t - GO)) % 1560) - 40, x = p.x + 46 * Math.sin(t * 0.9 + i * 1.7); return `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(t * 38 + i * 60)}) scale(${n(p.r)} ${n(p.r * (0.55 + 0.35 * Math.sin(t * 1.7 + i)))})" d="M0,-1.2C.9,-.8 .9,.7 0,1.2C-.9,.7 -.9,-.8 0,-1.2Z" fill="${p.c}" opacity="${n(seg(t, GO + 0.3, GO + 0.9) * (1 - seg(y, 1180, 1330)) * seg(y, 440, 540))}"/>`; }).join('');
const BITS = Array.from({ length: 14 }, (_, i) => ({ a: -Math.PI * (0.08 + (0.84 * i) / 13), v: 860 + ((i * 7) % 5) * 110, c: [CREAM, GOLD, '#FFE6BE', RED][i % 4], r: 14 + ((i * 5) % 4) * 4, w: (i % 2 ? 1 : -1) * (300 + ((i * 3) % 4) * 90) }));

function frame(t: number): string {
  const c = cloth(t);
  let s = scene('#2B1C40', '#38264F', '#3B2853', '#51396C', '#4A3365', 415);
  if (t >= GO) {
    const k = out(seg(t, GO, GO + 0.42)), R = 1750 * k;
    if (k < 1) s += `<circle cx="${CX}" cy="1210" r="${n(R + 90 * Math.min(1, k * 6))}" fill="#FFD9A0"/><clipPath id="rv"><circle cx="${CX}" cy="1210" r="${n(R)}"/></clipPath><g clip-path="url(#rv)">`;
    s += scene('#F07843', '#FFA75E', '#DB633C', '#FFD3A1', '#BF4B30', 445 * spr(t - GO - 0.1, 1.7, 0.42)) + petals(t);
    if (k < 1) s += '</g>';
  }
  if (t < GO) { const h = t < DROP ? 1 - (t / DROP) ** 2 : -hopY(t) / 60, k = 1 - 0.5 * Math.min(1, h); s += `<ellipse cx="${CX}" cy="${GY + 20}" rx="${n(330 * k)}" ry="${n(34 * k)}" fill="#170B28" opacity=".45"/>`; }
  if (t > GO && t < GO + 0.95) { const u = t - GO; for (const b of BITS) s += `<path transform="translate(${n(CX + Math.cos(b.a) * b.v * u * 0.9)} ${n(1150 + Math.sin(b.a) * b.v * u * 1.15 + 1250 * u * u)}) rotate(${n(b.w * u)}) scale(${n(b.r * Math.min(1, u / 0.06) * (1 - seg(u, 0.55, 0.95)))})" d="M0,-1.2C.9,-.8 .9,.7 0,1.2C-.9,.7 -.9,-.8 0,-1.2Z" fill="${b.c}"/>`; }
  s += dust(t, LAND, CX, GY, 340, ['#FFDDB4', '#E99A62']);
  s += `<g transform="translate(${CX} ${CY}) scale(${K})">${c.back}`;
  if (t >= GO) { const k = 1 - 0.45 * Math.min(1, Math.max(0, -yAt(t)) / 120); s += `<ellipse cx="0" cy="214" rx="${n((HER ? 84 : 72) * k)}" ry="${n(11 * k)}" fill="#0A2F38" opacity=".42"/>`; }
  if (t >= GO - 0.02) s += wearer(t);
  s += c.front + '</g>';
  if (t < TAP + 0.05) { const a = seg(t, 0.5, 0.75) * (1 - seg(t, TAP, TAP + 0.05)), p = 1 + 0.03 * Math.sin((t - 0.6) * TAU * 0.9); s += `<g opacity="${n(a)}" transform="translate(540 1636) scale(${n(p)})"><text font-size="58" font-weight="900" fill="#E8D4FF">Tap to open</text></g>`; }
  s += press(t, TAP, CX, 1262);
  return s + words(t, { tag: 'EVERYDAY', pill: ['#E2F6E0', '#A9D9AE', '#1D7044'], name: 'Kurdish', line: 'Put it on. Stand a little taller.', soft: '#5E1B12', btn: '#B5432A', btnEdge: '#FFD0A8' }, LAND + 0.12, LAND + 0.24, PROUD + 0.05, PROUD - 0.1);
}
export const kurdishShow = { frame, END, marks: { TAP, GO, JUMP, LAND, PROUD, SALAM, RISE, TURN, GLAD, END } };
