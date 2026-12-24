// The moment a rare costume is opened, as a film (owner 2026-12-24): a woven saddlebag with something in it, one tap, the
// wearer springs out and the bag falls open into the rug he lands on; then the costume's own move, its back, a wave.
// Always the same (nothing drawn by chance, no countdown), no sound. __at(seconds) draws one frame, so a recorder can step
// it. ?who=man|woman|boy|girl.
import { DEFAULT, normalize, setAnime, setClean, type Fig, type Xp } from '../src/ui/figure';
import { CAMEL_REST, camel, twigArt, type CamelPose } from '../src/ui/costumes/camel';
import { both, mass, poly, type P2, type P3 } from '../src/ui/costume3d';
import type { Limb } from '../src/ui/costumes/common';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), WHO: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, outfit: 0, hold: 0 }, woman: { body: 1, skin: 1, head: 2, headC: 6, outfit: 3, hold: 0, beard: 0 },
  boy: { body: 2, skin: 4, hair: 2, head: 0, outfit: 0, hold: 0, beard: 0 }, girl: { body: 3, skin: 3, hair: 5, hairC: 1, head: 0, outfit: 3, hold: 0, beard: 0 },
};
const F = normalize({ ...DEFAULT, ...WHO[q.get('who') ?? 'man'] } as Fig);
const K = 2.72, CX = 528, GY = 1398, CY = GY - 216 * K; // u units to the page: the soles stand at 216
const n = (x: number) => Math.round(x * 100) / 100, TAU = Math.PI * 2;
const seg = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => k * k * (3 - 2 * k), out = (k: number) => 1 - (1 - k) ** 3;
/** From 0 to 1 past its mark and back (f swings a second, z how soon they die). */
const spr = (t: number, f: number, z: number) => (t <= 0 ? 0 : 1 - Math.exp(-z * TAU * f * t) * Math.cos(TAU * f * Math.sqrt(1 - z * z) * t));
const ring = (t: number, f: number, z: number) => (t <= 0 ? 0 : Math.exp(-z * TAU * f * t) * Math.cos(TAU * f * t));

// ---- the clock (seconds)
const LANDBAG = 0.3, WIG = 0.72, EARS = 1.02, PEEK = 1.42, TAP = 2.62, GO = 3.02, G = 2300, FROM = 215, TOP = -105;
const V0 = Math.sqrt(2 * G * (FROM - TOP)), UP = V0 / G, LAND = GO + UP + Math.sqrt((-2 * TOP) / G);
const PROUD = LAND + 0.55, CHEW = PROUD + 0.75, CHEWS = 1.44, INHALE = CHEW + CHEWS + 0.14, PFF = INHALE + 0.2, LAUGH = PFF + 0.5, TURN = LAUGH + 1.05, TURNS = 1.25, WAVE = TURN + TURNS - 0.1;
export const END = WAVE + 1.35;

// ---- arms
type Arms = [Limb, Limb];
const arm = (s: P3, e: P3, h: P3, hand?: Limb['hand'], ang?: number): Limb => ({ s, e, h, hand, ang });
const mir = (l: Limb): Limb => ({ ...l, s: [-l.s[0], l.s[1], l.s[2]], e: [-l.e[0], l.e[1], l.e[2]], h: [-l.h[0], l.h[1], l.h[2]] });
const pair = (l: Limb): Arms => [mir(l), l];
const S: P3 = [48, 90, 0];
const REST = CAMEL_REST, UPARMS = pair(arm(S, [90, 66, 2], [100, 20, 6], 'raise')), WIDE = pair(arm(S, [92, 82, 4], [128, 52, 10], 'wave')), FLOAT = pair(arm(S, [92, 62, 2], [106, 14, 6], 'wave')), HIPS = pair(arm(S, [97, 112, -14], [67, 139, 8])), TUCK = pair(arm(S, [66, 116, 6], [30, 128, 44])), OUTA = pair(arm(S, [88, 104, 8], [104, 68, 24], 'wave')), HOLD = pair(arm(S, [84, 122, 8], [45, 139, 55])), BRACE = pair(arm(S, [80, 118, 6], [104, 146, 18]));
const mixArms = (a: Arms, b: Arms, k: number): Arms => [0, 1].map((i) => { const A = a[i], B = b[i], m = (p: P3, r: P3) => p.map((x, j) => mix(x, r[j], k)) as P3, o = k < 0.5 ? A : B; return { s: m(A.s, B.s), e: m(A.e, B.e), h: m(A.h, B.h), hand: o.hand, ang: undefined }; }) as Arms;
/** What the arms do: from each time on they spring to the pose. */
const ARMS: [number, Arms, number][] = [[0, TUCK, 1], [GO, UPARMS, 3.4], [GO + 0.3, WIDE, 3.2], [GO + 0.6, FLOAT, 3.4], [LAND - 0.03, BRACE, 4.5], [LAND + 0.26, REST, 2.4], [PROUD, HIPS, 2.6], [PFF, OUTA, 4.2], [LAUGH, HOLD, 3], [TURN - 0.12, REST, 2.2], [WAVE, REST, 2.6]];
function armsAt(t: number): Arms {
  let a = ARMS[0][1];
  for (let i = 1; i < ARMS.length; i++) if (t > ARMS[i][0]) a = mixArms(a, ARMS[i][1], Math.min(1.12, spr(t - ARMS[i][0], ARMS[i][2], 0.62)));
  const w = Math.min(1.08, spr(t - WAVE, 2.4, 0.6));
  if (w > 0) { const sw = Math.sin((t - WAVE - 0.18) * TAU * 2.1) * seg(t, WAVE + 0.15, WAVE + 0.35) * (1 - seg(t, END - 0.3, END - 0.05) * 0.4), W = mir(arm(S, [96, 82, 8], [106 + sw * 13, 38 - Math.abs(sw) * 3, 16], 'wave')); a = [mixArms(a, [W, W], w)[0], a[1]]; }
  return a;
}
const XPS: [number, Xp][] = [[0, 'excited'], [LAND + 0.3, 'happy'], [PROUD + 0.05, 'proud'], [CHEW + 0.42, 'aside'], [PFF + 0.03, 'wow'], [LAUGH + 0.02, 'laugh'], [TURN - 0.1, 'happy'], [WAVE + 0.62, 'laugh']];
const at = <T,>(L: [number, T][], t: number) => { let v = L[0][1]; for (const [a, b] of L) if (t >= a) v = b; return v; };

// ---- the body's own movement
/** How far down from his place he is (u). */
function yAt(t: number): number {
  if (t < GO) { let y = 330; y += (206 - 330) * spr(t - EARS, 3.2, 0.5); y += (147 - 206) * spr(t - PEEK, 2.8, 0.46); y += 170 * out(seg(t, TAP + 0.1, TAP + 0.24)); return y; }
  if (t < LAND) { const s = t - GO; return FROM - V0 * s + (G * s * s) / 2; }
  if (t > TURN && t < TURN + TURNS) return -4 * Math.abs(Math.sin(((t - TURN) / TURNS) * TAU * 1.5));
  return 0;
}
function sqAt(t: number): number {
  if (t < GO) return 1;
  if (t < LAND) { const s = t - GO; return 1 + 0.13 * Math.abs(1 - s / UP) * (s < UP ? 1 - 0.2 * seg(s, 0, 0.1) : 0.75) - 0.02; }
  const s = t - LAND;
  let v = 1 - 0.27 * ring(s, 2.7, 0.24);
  v += 0.035 * io(seg(t, INHALE, PFF - 0.03)) * (1 - seg(t, PFF, PFF + 0.08)) - 0.05 * ring(t - PFF - 0.02, 5, 0.12) * (t > PFF ? 1 : 0);
  if (t > LAUGH) { const e = 1 - seg(t, LAUGH + 0.75, LAUGH + 1); v += -0.018 * e + 0.034 * e * Math.sin((t - LAUGH) * TAU * 4.4); }
  v -= 0.05 * Math.sin(seg(t, TURN - 0.16, TURN + 0.05) * Math.PI);
  if (t > WAVE + 0.6) { const e = 1 - seg(t, WAVE + 1.1, WAVE + 1.3); v += 0.022 * e * Math.sin((t - WAVE - 0.6) * TAU * 4.2); }
  return v + 0.007 * Math.sin(t * TAU * 0.55);
}
const REST_DEG = -40;
function degAt(t: number): number {
  if (t < GO) return -14;
  if (t < TURN) return mix(-14, REST_DEG, io(seg(t, GO + 0.1, LAND)));
  const k = seg(t, TURN, TURN + TURNS), e = 0.5 - 0.5 * Math.cos(Math.PI * k), over = 5 * ring(t - TURN - TURNS, 2, 0.3) * 0;
  return REST_DEG - 360 * e + over;
}
// what hangs on him comes after him: small springs run once from the movement above
const DT = 1 / 240, N = Math.ceil((END + 0.2) / DT), lag = { hump: [] as number[], tail: [] as number[], tass: [] as number[], ear: [] as number[] };
{
  const st = { hump: [0, 0], tail: [0, 0], tass: [0, 0], ear: [0, 0] };
  const run = (k: keyof typeof st, target: number, f: number, z: number) => { const s = st[k], w = TAU * f; s[1] += (w * w * (target - s[0]) - 2 * z * w * s[1]) * DT; s[0] += s[1] * DT; lag[k].push(s[0]); };
  const body = (t: number) => yAt(t) + (52 - 216) * (sqAt(t) - 1);
  for (let i = 0; i <= N; i++) {
    const t = i * DT, vy = t < GO + 0.02 ? 0 : Math.abs(yAt(t) - yAt(t - DT)) > 20 ? 0 : (body(t) - body(t - DT)) / DT, vr = (degAt(t) - degAt(t - DT)) / DT, clamp = (x: number, m: number) => Math.max(-m, Math.min(m, x));
    run('hump', clamp(vy * 0.02, 11), 3.6, 0.17); run('tail', clamp(vy * 0.0016, 1.1) + clamp(vr * 0.0016, 0.6), 2.1, 0.2);
    run('tass', clamp(-vr * 0.0028, 0.9), 1.8, 0.16); run('ear', clamp(vy * 0.0014, 1.3), 4.6, 0.22);
  }
}
const lagAt = (k: keyof typeof lag, t: number) => { const x = Math.max(0, Math.min(N - 1, t / DT)), i = Math.floor(x); return mix(lag[k][i], lag[k][i + 1], x - i); };

/** The twig goes round with the jaw, up on one side and down on the other, and follows the head otherwise. */
const SPIT = PFF + 0.05;
const twigAt = (t: number, chew: number) => 10 + chew * 30 + Math.max(-26, Math.min(26, lagAt('ear', t) * 20)) - 16 * io(seg(t, INHALE, PFF));
/** Blown out, it tumbles through the air and comes to rest beside the rug. */
function twigFlight(t: number): string {
  const T = 1.35, s = Math.min(t - SPIT, T), k = s / T, after = t - SPIT - T, Z = K * 1.15;
  const x = 252 - 102 * k - 46 * Math.sin(k * Math.PI) + 16 * Math.sin(k * TAU * 1.5) * k * (1 - k) * 2, y = 742 - 600 * s + 858 * s * s - (after > 0 ? 16 * Math.abs(Math.sin(after * 11)) * Math.exp(-after * 9) : 0);
  const a = 6 + 352 * (0.75 * k + 0.25 * io(k)) + (after > 0 ? 5 * Math.sin(after * 22) * Math.exp(-after * 8) : 0), near = seg(y, 1150, 1480);
  return (near > 0 ? `<ellipse cx="${n(x)}" cy="1512" rx="${n(62 * near)}" ry="${n(8 * near)}" fill="#2A1A78" opacity=".5"/>` : '') + `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${twigArt(25 * Z, 0, -1, 0, Z)}</g>`;
}
function pose(t: number): CamelPose {
  const chewE = Math.sin(Math.PI * Math.min(1, seg(t, CHEW - 0.02, CHEW + CHEWS)) ** 0.8) ** 0.5, chew = t > CHEW && t < CHEW + CHEWS ? Math.sin(((t - CHEW) / CHEWS) * TAU * 3) * Math.min(1, chewE * 1.1) : 0;
  const pf = t - PFF, flapE = pf > 0 && pf < 0.5 ? Math.min(1, pf / 0.03) * (1 - seg(pf, 0.34, 0.5)) : 0, flap = flapE * Math.sin(pf * TAU * 9.5);
  let lid = 0.4;
  // peeking: half open, a slow blink, the tap wakes it; on him: bored, more so while it chews, shut tight as it blows
  lid = mix(lid, 1, Math.sin(Math.PI * seg(t, 2.2, 2.46)));
  if (t > TAP && t < GO) lid = mix(lid, 0.02, seg(t, TAP, TAP + 0.05));
  if (t >= GO && t < LAND + 0.1) lid = 0.12;
  if (t >= LAND + 0.1) lid = mix(0.12, 0.42, io(seg(t, LAND + 0.1, LAND + 0.5)));
  if (t > CHEW - 0.2) lid = mix(lid, 0.52, io(seg(t, CHEW - 0.2, CHEW)));
  if (t > INHALE) lid = mix(lid, 1, seg(t, INHALE, PFF)) ;
  if (t > PFF + 0.45) lid = mix(1, 0.5, io(seg(t, PFF + 0.45, PFF + 0.7)));
  for (const b of [PROUD + 0.35, TURN + TURNS - 0.05, WAVE + 0.95]) lid = Math.max(lid, Math.sin(Math.PI * seg(t, b, b + 0.2)));
  const look = t < TAP ? -1.6 * io(seg(t, 1.72, 1.82)) + 3.2 * io(seg(t, 1.98, 2.1)) - 1.6 * io(seg(t, 2.3, 2.38)) : 0;
  const lip = io(seg(t, INHALE, PFF - 0.02)) * (1 - seg(t, PFF + 0.42, PFF + 0.56)) + (chew ? 0.1 : 0);
  const step = t > TURN && t < TURN + TURNS ? ((t - TURN) / TURNS) * TAU * 1.5 : -1, lift = (i: number) => (step < 0 ? 0 : -11 * Math.max(0, Math.sin(step + i * Math.PI)) );
  // in the air: the legs trail, kick out at the top, then reach for the rug
  const kick = t < LAND ? io(seg(t, GO + 0.26, GO + 0.44)) * (1 - io(seg(t, GO + 0.58, LAND - 0.04))) : 0, trail = t >= GO && t < LAND ? Math.sin(Math.PI * seg(t, GO, GO + 0.36)) : 0, air = kick + trail > 0.001;
  const flick = Math.sin(seg(t, 1.24, 1.36) * TAU) + Math.sin(seg(t, PROUD + 0.5, PROUD + 0.66) * TAU);
  const tilt = -7 * io(seg(t, INHALE, PFF)) * (1 - seg(t, PFF, PFF + 0.12)) + flapE * 3 + flap * 2.2 + (t > LAUGH ? -5 * io(seg(t, LAUGH, LAUGH + 0.14)) * (1 - io(seg(t, LAUGH + 0.75, LAUGH + 1.02))) : 0) - 4 * ring(t - LAND - 0.03, 2.4, 0.3) * seg(t, LAND, LAND + 0.05) + (chew ? chew * 2.4 : 0) + 3 * io(seg(t, WAVE, WAVE + 0.3));
  return {
    xp: at(XPS, t), arms: armsAt(t), lid, look, chew, flap, lip, sq: sqAt(t), twig: t < SPIT ? twigAt(t, chew) : undefined, ear: lagAt('ear', t) + flick * 0.9, hump: lagAt('hump', t), tass: lagAt('tass', t) + flap * 0.3,
    tail: lagAt('tail', t) + (t > LAND ? 0.22 * Math.sin((t - LAND) * TAU * 0.62) : 0), head: { tilt, y: flapE * 2 },
    feet: air ? [[-19 * kick, -25 * kick + 5 * trail, 8 * kick - 6 * trail], [19 * kick, -17 * kick + 2 * trail, 8 * kick - 9 * trail]] : [[0, lift(0), 0], [0, lift(1), 0]],
  };
}

// ---- the bag that becomes the rug: one round cloth, each place on it `s` from its middle (0) to its rim (1)
const RED = '#D8434A', INK = '#3A2320', CREAM = '#FFF3DC', GOLD = '#F6BE3B', INNER = '#8E2338';
const SHUT: [number, number, number][] = [[0, 0, 214], [0.3, 66, 214], [0.4, 86, 203], [0.6, 94, 164], [0.8, 88, 124], [1, 95, 92]];
const curveAt = (s: number): [number, number] => { let i = 1; while (i < SHUT.length - 1 && SHUT[i][0] < s) i++; const a = SHUT[i - 1], b = SHUT[i], k = io((s - a[0]) / (b[0] - a[0])) * 0.35 + ((s - a[0]) / (b[0] - a[0])) * 0.65; return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
function cloth(t: number): { back: string; front: string; clip: string } {
  const open = t < GO + 0.12 ? 0 : spr(t - GO - 0.12, 1.6, 0.52), E = 0.17;
  let bs = 1, rot = 0, dy = 0;
  if (t < LANDBAG) { const k = t / LANDBAG; dy = -420 * (1 - k * k); bs = 1.08; }
  else bs = 1 - 0.2 * ring(t - LANDBAG, 3, 0.24);
  if (t > WIG && t < TAP) rot = 4.5 * Math.sin((t - WIG) * TAU * 3.4) * Math.sin(Math.PI * seg(t, WIG, WIG + 0.6)) + 2.5 * Math.sin((t - EARS) * TAU * 5) * Math.sin(Math.PI * seg(t, EARS, EARS + 0.3));
  bs -= 0.07 * ring(t - TAP, 4, 0.2) * (t > TAP ? 1 : 0);
  if (t > GO - 0.2) bs -= 0.26 * io(seg(t, GO - 0.2, GO - 0.05)) * (1 - seg(t, GO, GO + 0.07)) - 0.12 * Math.sin(Math.PI * seg(t, GO, GO + 0.12));
  if (t > TAP + 0.12 && t < GO) rot += 2.2 * Math.sin(t * TAU * 11) * seg(t, TAP + 0.12, GO - 0.1);
  const P = (s: number): [number, number] => {
    const [r, y] = curveAt(s), k = Math.max(0, open * 1.25 - (1 - s) * 0.35 * (1 - Math.min(1, open))), kk = Math.min(k, 1.06), R = 150 * s;
    // (it swings out and down: the rim goes round, not straight)
    const up = Math.sin(Math.PI * Math.min(1, kk)) * 14 * s, yy = 214 - (214 - y) * bs, rr = r * (1 + (1 - bs) * 0.4);
    return [mix(rr, R, kk), Math.min(216, mix(yy, 214, Math.min(1, kk)) - up)];
  };
  const pt = (s: number, a: number): P2 => { const [r, y] = P(s); return [r * Math.sin(a), y + E * r * Math.cos(a)]; };
  const bands: [number, number, string][] = [[0, 0.46, RED], [0.46, 0.485, GOLD], [0.485, 0.52, INK], [0.52, 0.72, CREAM], [0.72, 0.755, INK], [0.755, 0.78, GOLD], [0.78, 0.95, RED], [0.95, 1, GOLD]];
  const arcF = (s: number, a: number, b: number, m = 30) => Array.from({ length: m + 1 }, (_, i) => pt(s, mix(a, b, i / m)));
  const dark = (c: string) => blend(c, INNER, 0.86 * (1 - Math.min(1, open * 1.4)));
  const diamond = (sa: number, a: number, ds: number, da: number) => poly([pt(sa - ds, a), pt(sa, a + da), pt(sa + ds, a), pt(sa, a - da)]);
  // seen from inside: the far wall while it is a bag, the whole rug once it lies open
  let back = '';
  for (const [, s1, c] of bands.slice().reverse()) back += `<path d="${poly(arcF(s1, 0, TAU, 60))}" fill="${dark(c)}"/>`;
  const M = 22;
  if (open > 0.05) for (let i = 0; i < M; i++) { const a = (i * TAU) / M; back += `<path d="${diamond(0.62, a, 0.072, 0.1)}" fill="${dark(RED)}"/><path d="${diamond(0.865, a, 0.04, 0.045)}" fill="${dark(CREAM)}"/>`; }
  if (open > 0.05) for (let i = 0; i < 12; i++) back += `<path d="${diamond(0.3, (i * TAU) / 12, 0.075, 0.17)}" fill="${dark(GOLD)}"/>`;
  // seen from outside: the near wall, as long as it stands
  let wall = '', stand = false;
  const Q = Math.PI / 2, step = 0.02;
  for (const [s0, s1, c] of bands) {
    const m = Math.max(1, Math.round((s1 - s0) / step));
    for (let i = 0; i < m; i++) { const a = mix(s0, s1, Math.max(0, i - 0.6) / m), b = mix(s0, s1, (i + 1) / m), pa = P(a), pb = P(b); if (pb[1] + E * pb[0] < pa[1] + E * pa[0] - 0.05) { stand = true; wall += `<path d="${poly([...arcF(b, -Q, Q, 20), ...arcF(a, Q, -Q, 20)])}" fill="${c}" stroke="${c}" stroke-width=".6"/>`; } }
  }
  let front = '';
  if (stand) {
    for (let i = -5; i <= 5; i++) { const a = (i * TAU) / M; wall += `<path d="${diamond(0.62, a, 0.072, 0.1)}" fill="${RED}"/><path d="${diamond(0.865, a, 0.04, 0.045)}" fill="${CREAM}"/>`; }
    const edge = [...arcF(1, -Q, Q, 24), ...Array.from({ length: 21 }, (_, i) => pt(1 - i * 0.035, Q)), ...arcF(0.3, Q, -Q, 24), ...Array.from({ length: 21 }, (_, i) => pt(0.3 + i * 0.035, -Q))];
    front = mass([poly(edge)], { c: RED, sh: '#5E1033', op: 0.34 }, { dx: -9, dy: -5, inner: wall });
  }
  // the tassels on its rim: hanging while it stands, lying outwards on the ground
  let tB = '', tF = '';
  const lay = Math.min(1, open * 1.1);
  for (let i = 0; i < 30; i++) {
    const a = ((i + 0.5) * TAU) / 30, [x, y] = pt(1, a), nearer = Math.cos(a) > 0, L = 15;
    if (!nearer && lay < 0.5) continue;
    const dx = mix(rot * -0.15, Math.sin(a) * L, lay), dy2 = mix(L, Math.cos(a) * E * L * 1.6 + 2.5, lay), l = Math.hypot(dx, dy2) || 1, ux = dx / l, uy = dy2 / l, w = 3.1;
    const d = `M${n(x - uy * w * 0.6)},${n(y + ux * w * 0.6)}L${n(x + uy * w * 0.6)},${n(y - ux * w * 0.6)}L${n(x + dx + uy * w * 1.25)},${n(y + dy2 - ux * w * 1.25)}L${n(x + dx - uy * w * 1.25)},${n(y + dy2 + ux * w * 1.25)}Z`;
    const s = `<path d="${d}" fill="${i % 2 ? GOLD : CREAM}"/>`;
    if (nearer && lay < 0.5) tF += s; else tB += s;
  }
  const g = (x: string) => (x ? `<g transform="translate(0 ${n(dy)}) rotate(${n(rot)} 0 214)">${x}</g>` : '');
  // who is inside shows above its rim, and below it only within its walls
  const side = Array.from({ length: 16 }, (_, i) => P(1 - i * 0.05)), low = Math.min(209, 214);
  const clip = poly([[-400, -900], [400, -900], [400, side[0][1]], ...side.map(([x, y]) => [x - 2, Math.min(low, y)] as P2), ...side.slice().reverse().map(([x, y]) => [2 - x, Math.min(low, y)] as P2), [-400, side[0][1]]]);
  return { back: g(tB + back), front: g(front + tF), clip };
}
function blend(a: string, b: string, k: number) { const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return `#${A.map((x, i) => Math.round(mix(x, B[i], Math.max(0, Math.min(1, k)))).toString(16).padStart(2, '0')).join('')}`; }

// ---- the place
const star = (x: number, y: number, r: number, c: string) => `<path d="M${x},${y - r}Q${x + r * 0.14},${y - r * 0.14} ${x + r},${y}Q${x + r * 0.14},${y + r * 0.14} ${x},${y + r}Q${x - r * 0.14},${y + r * 0.14} ${x - r},${y}Q${x - r * 0.14},${y - r * 0.14} ${x},${y - r}Z" fill="${c}"/>`;
const STARS: [number, number, number][] = [[120, 520, 17], [946, 470, 22], [196, 868, 11], [985, 860, 13], [92, 1140, 13], [880, 640, 9], [250, 612, 8]];
function scene(sky: string, disc: string, d1: string, d2: string, starC: string, discR: number, twinkle: number): string {
  return `<rect width="1080" height="1920" fill="${sky}"/>` + STARS.map(([x, y, r], i) => star(x, y, r * (0.82 + 0.18 * Math.sin(twinkle * 2.6 + i * 1.9)), starC)).join('')
    + (discR > 0 ? `<circle cx="${CX}" cy="965" r="${n(Math.max(0, discR))}" fill="${disc}"/>` : '')
    + `<path d="M0,1290C190,1212 372,1232 560,1290S900,1352 1080,1262V1920H0Z" fill="${d1}"/><path d="M0,1402C240,1336 430,1330 640,1352S960,1420 1080,1376V1920H0Z" fill="${d2}"/>`;
}
const BITS = Array.from({ length: 16 }, (_, i) => ({ a: -Math.PI * (0.08 + (0.84 * i) / 15), v: 900 + ((i * 7) % 5) * 110, c: [CREAM, GOLD, RED, '#B9A5FF'][i % 4], r: 15 + ((i * 5) % 4) * 4, w: (i % 2 ? 1 : -1) * (300 + ((i * 3) % 4) * 90) }));

export function frame(t: number): string {
  const c = cloth(t), y = yAt(t), inBag = t < GO + 0.3, V = `translate(${CX} ${CY}) scale(${K})`;
  let s = scene('#231A54', '#2D226A', '#32276F', '#3C2F85', '#6A5AC0', 400, t);
  // light: the violet opens from the bag
  if (t >= GO) {
    const k = out(seg(t, GO, GO + 0.44)), R = 1750 * k;
    if (k < 1) s += `<circle cx="${CX}" cy="1210" r="${n(R + 90 * Math.min(1, k * 6))}" fill="#A48BFF"/><clipPath id="rv"><circle cx="${CX}" cy="1210" r="${n(R)}"/></clipPath><g clip-path="url(#rv)">`;
    s += scene('#6C4DE6', '#8266F2', '#5B3CCB', '#4F31B8', '#A993FF', 452 * spr(t - GO - 0.12, 1.7, 0.42), t);
    if (k < 1) s += '</g>';
  }
  // shade on the ground
  const high = Math.max(0, -y) / 120, sh = t < GO ? 1 - Math.min(1, Math.max(0, (LANDBAG - t) / LANDBAG)) * 0.6 : 1;
  if (t < GO + 0.2) s += `<ellipse cx="${CX}" cy="${GY + 28}" rx="${n(330 * sh)}" ry="${n(34 * sh)}" fill="#0F0A33" opacity=".45"/>`;
  if (t > GO && t < GO + 0.95) { const τ = t - GO; for (const b of BITS) { const x = CX + Math.cos(b.a) * b.v * τ * 0.9, yy = 1130 + Math.sin(b.a) * b.v * τ * 1.15 + 1250 * τ * τ, r = b.r * Math.min(1, τ / 0.06) * (1 - seg(τ, 0.55, 0.95)); s += `<path transform="translate(${n(x)} ${n(yy)}) rotate(${n(b.w * τ)}) scale(${n(r)})" d="M0,-1.3L1,0L0,1.3L-1,0Z" fill="${b.c}"/>`; } }
  s += `<g transform="${V}">${c.back}`;
  if (t >= LAND - 0.35) s += `<ellipse cx="0" cy="214" rx="${n(64 * (1 - 0.45 * Math.min(1, high)))}" ry="${n(10 * (1 - 0.45 * Math.min(1, high)))}" fill="#3A0D2A" opacity=".42"/>`;
  if (t > EARS && !(t > TAP + 0.26 && t < GO)) {
    const lean = t >= GO && t < LAND ? 7 * Math.sin(Math.PI * seg(t, GO + 0.1, GO + 0.5)) - 5 * Math.sin(Math.PI * seg(t, GO + 0.45, LAND)) : 0;
    const g = `<g transform="translate(0 ${n(y + (F.body >= 2 && t >= GO ? 30 : 0))}) rotate(${n(lean)} 0 110)">${camel(F, degAt(t), pose(t))}</g>`;
    s += inBag ? both([c.clip], g) : g;
  }
  s += c.front + '</g>';
  // the tap, the scraps of weave, the dust where he lands
  if (t < TAP + 0.05) { const a = seg(t, 0.55, 0.8) * (1 - seg(t, TAP, TAP + 0.05)), p = 1 + 0.03 * Math.sin((t - 0.6) * TAU * 0.9); s += `<g opacity="${n(a)}" transform="translate(${CX} 1636) scale(${n(p)})"><text font-size="58" font-weight="900" fill="#CFC3FF">Tap to open</text></g>`; }
  if (t > TAP - 0.02 && t < TAP + 0.4) { const k = out(seg(t, TAP - 0.02, TAP + 0.4)); s += `<circle cx="${CX}" cy="1235" r="${n(40 + 170 * k)}" fill="none" stroke="#fff" stroke-width="${n(18 * (1 - k))}" opacity="${n(1 - k)}"/>`; }
  if (t > LAND && t < LAND + 0.55) { const k = seg(t, LAND, LAND + 0.55), e = out(k); for (const d of [-1, 1]) for (const [dx, dy, r] of [[250, 0, 44], [330, -26, 32], [392, 4, 23]]) s += `<circle cx="${n(CX + d * (120 + dx * e))}" cy="${n(GY + 12 + dy * e * 1.4 - 18 * e)}" r="${n(r * Math.sin(Math.PI * Math.min(1, 0.2 + k * 0.8)))}" fill="#C8B9FF"/>`; }
  // its lips blow: three small puffs
  if (t > PFF && t < PFF + 0.75) for (let i = 0; i < 4; i++) { const a = PFF + 0.02 + i * 0.1, k = seg(t, a, a + 0.45); if (k <= 0 || k >= 1) continue; const e = out(k), x = 322 - 170 * e, yy = 712 + (i % 2 ? 34 : -22) * e, r = 34 * Math.sin(Math.PI * Math.min(1, 0.25 + k * 0.75)); s += `<g fill="#EDE6FF"><circle cx="${n(x)}" cy="${n(yy)}" r="${n(r)}"/><circle cx="${n(x + r * 0.95)}" cy="${n(yy + r * 0.2)}" r="${n(r * 0.7)}"/><circle cx="${n(x - r * 0.7)}" cy="${n(yy + r * 0.35)}" r="${n(r * 0.62)}"/></g>`; }
  if (t >= SPIT) s += twigFlight(t);
  // words and buttons
  const pop = (a: number, f = 2.4, z = 0.58) => Math.max(0, spr(t - a, f, z));
  const A = LAND + 0.12, B = LAND + 0.24, C = PROUD + 0.1;
  if (t > A) s += `<g transform="translate(540 196) scale(${n(pop(A))})"><rect x="-104" y="-38" width="208" height="82" rx="41" fill="#C98A12"/><rect x="-104" y="-44" width="208" height="80" rx="40" fill="#FFC83D"/><text y="12" font-size="44" font-weight="900" fill="#5A3403" letter-spacing="4">RARE</text></g>`;
  if (t > B) s += `<g transform="translate(540 338) scale(${n(pop(B))})"><text font-size="112" font-weight="900" fill="#fff">The Camel</text></g>`;
  if (t > C) s += `<text x="540" y="${n(412 + 14 * (1 - out(seg(t, C, C + 0.3))))}" font-size="46" font-weight="800" fill="#DDD3FF" opacity="${n(seg(t, C, C + 0.22))}">You smile. The camel does not.</text>`;
  const D = PROUD - 0.05;
  if (t > D) { const u = 420 * (1 - Math.min(1.03, spr(t - D, 2, 0.62))); s += `<g transform="translate(0 ${n(u)})"><rect x="90" y="1572" width="900" height="132" rx="38" fill="#CFC0FF"/><rect x="90" y="1558" width="900" height="132" rx="38" fill="#fff"/><text x="540" y="1642" font-size="52" font-weight="900" fill="#5B3CCB">Wear it</text><text x="540" y="1786" font-size="48" font-weight="900" fill="#fff">Share</text></g>`; }
  return s;
}
const el = document.getElementById('s')!;
(window as any).__at = (t: number) => { el.innerHTML = frame(t); };
(window as any).__end = END; (window as any).__marks = { TAP, GO, LAND, PROUD, CHEW, INHALE, PFF, LAUGH, TURN, WAVE, END };
document.fonts.load('900 40px Nunito').then(() => { if (q.get('t')) (window as any).__at(+q.get('t')!); else if (q.get('play') !== '0') { const t0 = performance.now(); const go = () => { (window as any).__at(((performance.now() - t0) / 1000) % (END + 0.6)); requestAnimationFrame(go); }; if (q.get('play')) go(); } (window as any).__ready = true; });
