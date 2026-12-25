// The Rain Cloud, round three: two characters. A boy in a big storm-blue raincoat lined in warm yellow (hood up, tall red
// boots), and his cloud: a small one with a will of its own, three round lobes, simple eyes and one curl on top that lies flat
// when it is sad. Its story, "the mirror puddle": it wants to see itself, so it rains a puddle in front of him and admires its
// reflection; he sees only a perfect puddle and jumps in; it sulks and rains on his hood alone; he squats still until the
// water is calm, and their two faces sit side by side in it. His boot creeps toward the water, the cloud looks, the boot goes back.
import { Lathe, fill, mass, oval, poly, rope, soften, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { HEAD, deepLathe, type Costume, type Move } from '../kit/build';
import { Frame, type Stance, type SuitPose } from '../kit/frame';
import { reach, type Reach } from '../kit/real';
import { Hood, clothCuff, padFoot } from '../kit/parts';
import { cuffLine, inkArm, lit, turned } from '../kit/stuff';
import { tube } from '../../costume3d';
import { mat, place } from '../../rig/skeleton';

const n = (x: number) => Math.round(x * 100) / 100;
const INK = '#111A45';
const COAT: Tone = { c: '#2F5594', sh: '#141E52', op: 0.55, hi: '#5F86CC', back: '#3D63A6', ink: INK, inkW: 2 };
const SLEEVE: Tone = { ...COAT, c: '#2C5190' };
const YEL: Tone = { c: '#FFC53D', sh: '#B4501C', op: 0.5, hi: '#FFE68C', ink: '#6A2E0E', inkW: 1.5 };
const BOOT: Tone = { c: '#E3443B', sh: '#6E0F1E', op: 0.5, hi: '#FF8C7C', ink: '#4A0A14', inkW: 1.8 };
const DROP: Tone = { c: '#86C8F4', sh: '#2C6FB8', op: 0.5, hi: '#DDF2FF', ink: '#1F4E8A', inkW: 1.4 };
const PAPER = '#F7E7A6';
/** The cloud in its moods: white, and two shades darker when it sulks. */
const CW: Tone = { c: '#F7F9FF', sh: '#8E9CC8', op: 0.42, hi: '#FFFFFF', ink: '#2C3766', inkW: 2.2 };
const CS: Tone = { c: '#A9B6D6', sh: '#4C5B8C', op: 0.46, hi: '#D3DCF0', ink: '#1E2752', inkW: 2.2 };
const EYE = '#1B2140';

/** The coat: loose, straight down from the shoulders and a little wider at the hem, to just over the knee. */
const COATL = new Lathe([[46, 24, 22], [58, 41, 34], [74, 51, 42], [98, 53, 44], [122, 57, 47], [146, 63, 51], [162, 68, 54], [168, 69, 54]]);
const HEMY = 164;
/** The hood: roomy and round, a soft point at the back of the crown; firm, so it keeps its shape when he walks. */
const SHELL = new Lathe([[-92, 20, 22, 0, -14], [-88, 32, 34, 0, -13], [-78, 46, 48, 0, -10], [-58, 62, 62, 0, -6], [-26, 71, 70, 0, -2], [14, 71, 66, 0, 1], [40, 63, 56, 0, 4], [58, 52, 46, 0, 5], [66, 43, 38, 0, 4], [70, 24, 21, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: COAT, open: [53, 53, 5], rim: [61, 60, 4], rimTone: YEL, lining: '#6B3410', well: '#C27A22', sh: [-20, -10] });

const STANCE: Stance<SuitPose> = { deg: 18, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 4, chest: -3, hips: -0.05, shoulders: 0.06 },
  arms: [{ s: [-40, 84, 0], e: [-60, 120, 10], h: [-62, 154, 24] }, { s: [40, 84, 0], e: [60, 120, 6], h: [64, 154, 18] }],
  legs: [[[-22, 138, 2], [-28, 168, 6], [-30, 199, 4]], [[22, 138, 0], [28, 168, 4], [30, 199, 2]]], feet: [{ yaw: 10 }, { yaw: 18 }],
  head: { turn: -8, tilt: 0, gaze: [0, -0.3] },
} };
const ss = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** At the top of a jump the coat flares out at the hem (param `flare`). */
const FLARE = { by: 'flare', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 110) / 56); return [p[0] * 0.3 * k, -10 * k, 0]; } };

// ---------- the cloud (local units, y down, the middle of its belly at 0,0)
/** Three round lobes on a soft flat belly: a big one in the middle, a smaller one each side. */
const LOBES: [number, number, number][] = [[2, -14, 37], [-38, 6, 27], [38, 8, 25]];
const sdCloud = (x: number, y: number) => {
  const k = 9; let d = Math.max(Math.abs(x) - 34, Math.abs(y - 16) - 12) - 6;
  for (const [cx, cy, r] of LOBES) { const e = Math.hypot(x - cx, y - cy) - r, h = Math.max(0, Math.min(1, 0.5 + (e - d) / (2 * k))); d = e * (1 - h) + d * h - k * h * (1 - h); }
  return d;
};
const CPTS: P2[] = (() => { const C: P2 = [0, -2], out: P2[] = []; for (let j = 0; j < 200; j++) { const a = (j / 200) * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a); let lo = 0, hi = 140; for (let s = 0; s < 24; s++) { const m = (lo + hi) / 2; if (sdCloud(C[0] + ux * m, C[1] + uy * m) < 0) lo = m; else hi = m; } out.push([C[0] + ux * lo, C[1] + uy * lo]); } return out; })();
const CLOUD_D = poly(CPTS);
/** Its curl on top: up and lively (0), swept to one side when it shows off (1), lying flat when it sulks (2). */
function curl(kind: number, t: Tone): string {
  const P: P2[] = kind === 0 ? [[-2, -46], [2, -58], [10, -66], [18, -66], [21, -59], [16, -54], [11, -57]]
    : kind === 1 ? [[2, -47], [12, -56], [26, -60], [38, -56], [42, -48], [36, -43], [31, -48]]
    : [[-4, -48], [8, -50], [20, -48], [28, -44], [30, -39], [25, -37], [21, -41]];
  const S = soften(P, 6), W = S.map((_, i) => { const u = i / (S.length - 1); return Math.max(1.8, 7.5 * (1 - u) ** 0.9); });
  return mass([rope(S, W, true)], t, { dx: -1, dy: -1.5 });
}
/** Its face: 0 curious, eyes down; 1 proud, chin up, eyes half shut; 2 shocked; 3 sulking (brows down, pout); 4 happy. */
function cloudFace(kind: number): string {
  const E: P2[] = [[-13, -6], [13, -6]];
  const blush = E.map(([x]) => fill(poly(oval(x * 1.45, 6, 6, 3.2, 20)), kind === 3 ? '#6A79A6' : '#FF9FB4', ' fill-opacity=".55"')).join('');
  let s = '';
  if (kind === 0) {
    for (const [x, y] of E) s += fill(poly(oval(x + 1, y + 2, 4.4, 6, 20)), EYE) + fill(poly(oval(x - 0.4, y - 0.6, 1.5, 1.8, 10)), '#FFFFFF');
    s += `<path d="M-4,8Q0,10.5 4,8" fill="none" stroke="${EYE}" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (kind === 1) {
    for (const [x, y] of E) s += fill(`M${x - 6},${y - 1}Q${x},${y - 7} ${x + 6},${y - 1}Q${x},${y + 3.4} ${x - 6},${y - 1}Z`, EYE) + `<path d="M${x - 6.5},${y - 3.4}Q${x},${y - 8.6} ${x + 6.5},${y - 3.4}" fill="none" stroke="${EYE}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M-6,6Q1,12 8,5" fill="none" stroke="${EYE}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (kind === 2) {
    for (const [x, y] of E) s += fill(poly(oval(x, y - 2, 6.2, 7.4, 24)), '#FFFFFF') + `<ellipse cx="${x}" cy="${y - 2}" rx="6.2" ry="7.4" fill="none" stroke="${EYE}" stroke-width="1.6"/>` + fill(poly(oval(x, y - 1, 2.6, 3, 14)), EYE);
    s += fill(poly(oval(0, 10, 3.4, 4.2, 18)), EYE);
  } else if (kind === 3) {
    // (brows made by the shape of the eye: its top cut by a slope down to the middle, never evil; a small pout)
    for (const [x, y] of E) { const sd = x < 0 ? 1 : -1; s += fill(`M${x - 5},${y - 1 - sd * 2}L${x + 5},${y - 1 + sd * 2}Q${x + 5},${y + 6} ${x},${y + 6.4}Q${x - 5},${y + 6} ${x - 5},${y - 1 - sd * 2}Z`, EYE)
      + `<path d="M${x - 7},${y - 4 - sd * 3}L${x + 7},${y - 4 + sd * 3}" stroke="${EYE}" stroke-width="2.4" stroke-linecap="round"/>`; }
    s += `<path d="M-5,11Q0,6.5 5,11" fill="none" stroke="${EYE}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else {
    for (const [x, y] of E) s += `<path d="M${x - 6},${y + 1}Q${x},${y - 6} ${x + 6},${y + 1}" fill="none" stroke="${EYE}" stroke-width="2.8" stroke-linecap="round"/>`;
    s += fill('M-7,5Q0,15 7,5Q0,8 -7,5Z', EYE) + fill('M-3.6,8.6Q0,11.8 3.6,8.6Q0,10 -3.6,8.6Z', '#FF8296');
  }
  return s + blush;
}
/** The whole cloud in one mood: body, curl, face. */
function cloudArt(mood: number): string {
  const t = mood === 3 ? CS : CW, ck = mood === 1 ? 1 : mood === 3 ? 2 : 0;
  const bumps = ['M-44,-12Q-36,-22 -24,-22', 'M-10,-44Q2,-50 14,-46'].map((d) => `<path d="${d}" fill="none" stroke="${t.hi}" stroke-width="4" stroke-linecap="round"/>`).join('');
  const belly = `<path d="M-46,18Q0,26 46,18" fill="none" stroke="${t.sh}" stroke-width="3" stroke-linecap="round" stroke-opacity=".55"/>`;
  return curl(ck, t) + mass([CLOUD_D], t, { dx: -9, dy: -11, hi: 3, glow: [-14, -30, 36], over: bumps + belly }) + `<g transform="translate(0 2) scale(1.35)">${cloudFace(mood)}</g>`;
}
/** A big clear raindrop with a highlight. */
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${n(x)},${n(y - 9 * k)}C${n(x + 2 * k)},${n(y - 4 * k)} ${n(x + 6 * k)},${n(y)} ${n(x + 6 * k)},${n(y + 4 * k)}A${n(6 * k)},${n(6 * k)} 0 0 1 ${n(x - 6 * k)},${n(y + 4 * k)}C${n(x - 6 * k)},${n(y)} ${n(x - 2 * k)},${n(y - 4 * k)} ${n(x)},${n(y - 9 * k)}Z`;
  return mass([d], DROP, { dx: -1.5 * k, dy: -1.5 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.3 * k, 2.4 * k, 12)), '#FFFFFF', ' fill-opacity=".85"');
}

// ---------- the puddle and what it shows
const GROUND = 199, PX = 30, PY = GROUND + 52, PRX = 134, PRY = 48;
const WATER = '#BFE4F8', WATER2 = '#E6F6FF', WEDGE = '#5FA4D6';
/** His reflection, drawn simply, the right way up for the eye: the round blue hood, its yellow rim, his face, eyes, a smile. */
function boyFace(x: number, y: number, s: number, skin: string, mood: number): string {
  const g = (inner: string) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${inner}</g>`;
  let f = fill(poly(oval(0, -2, 30, 31, 40)), COAT.c) + fill(poly(oval(-10, -14, 12, 9, 24)), COAT.hi!, ' fill-opacity=".5"') + `<ellipse cx="0" cy="-2" rx="30" ry="31" fill="none" stroke="${INK}" stroke-width="2"/>`;
  f += fill(poly(oval(0, 3, 21, 22, 36)), YEL.c) + fill(poly(oval(0, 4, 17, 18, 32)), skin) + `<ellipse cx="0" cy="3" rx="21" ry="22" fill="none" stroke="${YEL.ink}" stroke-width="1.6"/>`;
  f += fill('M-15,-8Q-4,-14 13,-10Q8,-4 -2,-5Q-10,-4 -15,-8Z', '#3A2418');
  for (const ex of [-6.5, 6.5]) f += fill(poly(oval(ex, 3, 2.6, 3.6, 14)), EYE) + fill(poly(oval(ex - 0.8, 1.8, 0.9, 1.1, 8)), '#FFFFFF');
  f += mood ? `<path d="M-6,11Q0,16 6,11" fill="none" stroke="#7E3A2C" stroke-width="2" stroke-linecap="round"/>` : `<path d="M-4,12L4,12" stroke="#7E3A2C" stroke-width="2" stroke-linecap="round"/>`;
  return g(f);
}
/** The puddle: a big light oval lying in front of him, tilted toward us; its inside by `kind`: 0 empty, 1 the cloud alone
 *  (proud), 2 broken into rings, 3 both faces side by side. */
function puddleArt(kind: number, skin: string): string {
  const clip = `<clipPath id="cpPud${kind}"><ellipse cx="${PX}" cy="${PY}" rx="${PRX - 3}" ry="${PRY - 3}"/></clipPath>`;
  const rim = fill(poly(oval(PX, PY + 2, PRX + 2, PRY + 3, 64)), WEDGE, ' fill-opacity=".55"');
  const water = fill(poly(oval(PX, PY, PRX, PRY, 64)), WATER) + `<ellipse cx="${PX}" cy="${PY}" rx="${PRX}" ry="${PRY}" fill="none" stroke="${DROP.ink}" stroke-width="1.6" stroke-opacity=".6"/>`;
  let inside = fill(poly(oval(PX - 26, PY - 12, 46, 7, 32)), WATER2, ' fill-opacity=".85"');
  if (kind === 1) inside += `<g transform="translate(${PX + 6} ${PY + 2}) scale(.5)">${cloudArt(1)}</g>`;
  if (kind === 3) inside += boyFace(PX - 44, PY + 2, 1.35, skin, 1) + `<g transform="translate(${PX + 56} ${PY + 4}) scale(.72)">${cloudArt(4)}</g>`;
  if (kind === 2) inside += [0.35, 0.65, 0.95].map((k) => `<ellipse cx="${PX}" cy="${PY}" rx="${n(PRX * k)}" ry="${n(PRY * k)}" fill="none" stroke="${WATER2}" stroke-width="3"/>`).join('');
  inside += fill(poly(oval(PX, PY, PRX, PRY, 64)), WATER, ' fill-opacity=".28"');
  const glint = `<path d="M${PX + 40},${PY - 18}Q${PX + 62},${PY - 14} ${PX + 72},${PY - 6}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/>`;
  return clip + rim + water + `<g clip-path="url(#cpPud${kind})">${inside}</g>` + glint;
}
/** The splash when he lands: a crown of water and a few drops flying. */
function splashArt(): string {
  const cx = PX, cy = PY - 4; let s = '';
  for (const [a, l, w] of [[160, 40, 10], [130, 52, 11], [100, 58, 12], [75, 54, 11], [45, 44, 10], [20, 34, 9]]) {
    const r = (a * Math.PI) / 180, bx = cx + Math.cos(r) * PRX * 0.7, by = cy - Math.sin(r) * 10, tx = bx + Math.cos(r) * l * 0.5, ty = by - Math.sin(r) * l - 10;
    s += mass([poly(soften([[bx - w / 2, by], [tx - 2, ty + 6], [tx, ty], [tx + 2, ty + 6], [bx + w / 2, by]], 3))], DROP, { dx: -1, dy: -1 });
  }
  return s + dropArt(cx - 70, cy - 60, 1.1) + dropArt(cx + 74, cy - 70, 1) + dropArt(cx - 30, cy - 92, 0.9) + dropArt(cx + 30, cy - 98, 0.95);
}

const OPEN = 0, LOOP = 3;
const FRAME = new Frame(STANCE, [0, 32], [15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
const RAW: Raw[] = [
  // 0 stroll: chin up, arms swinging, mid-step on the front heel, the back heel up
  { body: { px: -40, py: -2, roll: 3, bend: -3, bend2: -2, hr: -8, hy: -6, tall: 1.01, x0: -16, x1: 22, y0: 0, y1: -6, heel0: 34, heel1: -10 }, hands: [{ at: [-110, 108], on: 'world', z: -16 }, { at: [40, 104], on: 'world', z: 30 }] },
  // 1 stomp: both knees up at the top of the jump, arms flung up, coat flaring
  { body: { px: 60, py: -48, roll: -2, bend: -4, bend2: -2, hr: -10, hy: -4, tall: 1.02, x0: -14, x1: 14, y0: -46, y1: -52, heel0: 10, heel1: 10 }, hands: [{ at: [-46, -20], on: 'world', z: 6 }, { at: [150, -26], on: 'world', z: -4 }] },
  // 2 together: squatting low on his heels behind the puddle, back upright, elbows on his knees, chin on both fists
  { body: { px: -60, py: 34, roll: 0, bend: 4, bend2: 2, hr: 10, hy: 4, tall: 0.96, x0: -36, x1: -52, y0: 0, y1: 0, heel0: 40, heel1: 40 }, hands: [{ at: [-80, 104], on: 'world', z: 44 }, { at: [-36, 104], on: 'world', z: 44 }] },
];
export const CB_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const P = CB_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(-1, 0.2, P[0]), at(0.8, 0.2, P[1]), at(1.8, 0.2, P[2]), at(2.8, 0.2, P[0])];

export const cloud4: Costume = {
  own: () => ({ cl: { on: 'world', at: [0, 0, 0] }, pd: { on: 'world', at: [0, 0, 0] } }),
  id: 'cloud4', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [16, 44], high: 640 },
  body(f, F, k) {
    const v = F.view, B = COATL, legs = F.pose.legs, near = F.near, far = F.far, shade = headShade(f, v, F.pose, 2, 10), bodyD = B.outline(v, 48, HEMY);
    const mid = (p: number[], q: number[], t: number) => p.map((x, m) => x + (q[m] - x) * t) as [number, number, number];
    const boot = (i: 0 | 1) => {
      const [, kn, a] = legs[i], T = tube([mid(kn, a, -0.2), mid(kn, a, 0.4), mid(kn, a, 0.95)], [17, 16, 15], v, 8), top = v.at(mid(kn, a, 0.08)), dn = v.at(mid(kn, a, 0.3)), ang = (Math.atan2(dn[1] - top[1], dn[0] - top[0]) * 180) / Math.PI - 90;
      const band = `<g transform="translate(${n(top[0])},${n(top[1])}) rotate(${n(ang)})"><path d="M-18.5,-6Q0,-9 18.5,-6L18,6Q0,9.5 -18,6Z" fill="#A8222A" stroke="${BOOT.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${i ? 9 : -14},-8l5,0l0,7l-5,0Z" fill="${YEL.c}" stroke="${YEL.ink}" stroke-width="1.6"/></g>`;
      return { name: `boot${i}`, svg: mass([T], BOOT, { dx: -6, dy: -2, hi: 2.4 }) + band, on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 7, when: { by: 'lg', is: 1 } };
    };
    // (squatting: the boots stand up out of the coat, knees under his forearms; drawn on their own, the knee a round cap)
    const shin = (x0: number, y0: number, x1: number, y1: number, i: number) => { const d = `M${x0 - 16},${y0 + 6}Q${x0 - 17},${y0 - 14} ${x0},${y0 - 15}Q${x0 + 17},${y0 - 14} ${x0 + 16},${y0 + 6}L${x1 + 15},${y1}L${x1 - 15},${y1}Z`;
      const band = `M${x0 - 16.5},${y0 + 4}Q${x0},${y0 + 9} ${x0 + 16.5},${y0 + 4}L${x0 + 16.5},${y0 + 14}Q${x0},${y0 + 19} ${x0 - 16.5},${y0 + 14}Z`;
      return mass([d], BOOT, { dx: -6, dy: -3, hi: 2.4, glow: [x0 - 5, y0 - 8, 14] }) + fill(band, '#A8222A', ` stroke="${BOOT.ink}" stroke-width="2"`) + fill(`M${x0 + (i ? 6 : -12)},${y0 + 2}l5,0l0,8l-5,0Z`, YEL.c, ` stroke="${YEL.ink}" stroke-width="1.4"`); };
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#8E1C1A', { toes: [[0, 16]] }));
    const pocket = (s: number) => B.patch(soften([[s * 16, 128], [s * 46, 126], [s * 48, 154], [s * 18, 156]].map(([t, y]) => [t, y] as P2), 4), v);
    const flap = (s: number) => B.patch(soften([[s * 14, 122], [s * 48, 120], [s * 47, 131], [s * 32, 134], [s * 15, 132]].map(([t, y]) => [t, y] as P2), 3), v);
    const toggles = [74, 96, 118].map((y) => mass([B.patch(soften([[-7, y - 2.6], [7, y - 2.6], [7.5, y + 2.6], [-7.5, y + 2.6]], 2), v)], YEL, { dx: -1, dy: -1.4 })).join('');
    const placket = `<path d="${B.line([[-2, 52], [-2, 158]], v)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    const stitch = `<path d="${B.ring(() => HEMY - 6, v)}" fill="none" stroke="${YEL.c}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    const T = turned(B, v, 0.36);
    const coat = mass([bodyD], COAT, { ...lit(T, 'cloth', COAT, { k: 1 }), cast: [shade, ...[1, -1].map((s) => flap(s))], over: placket + toggles + stitch
      + [1, -1].map((s) => mass([pocket(s)], COAT, { dx: -3, dy: -3 }) + mass([flap(s)], COAT, { dx: -2, dy: -3 })).join('') });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [20, 20, 19], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: YEL, trim: INK, w: [16, 18.5], long: 10 });
    const cbox: [number, number, number, number] = [-90, -90, 180, 150];
    const rainD = [dropArt(-22, 44, 1.1), dropArt(14, 72, 1.15), dropArt(-8, 104, 1.1)].join('');
    return [
      ...[0, 1, 2, 3].map((kd) => ({ name: `pud${kd}`, svg: puddleArt(kd, skinC), on: 'pd', placed: true, cell: 6, box: [PX - PRX - 10, PY - PRY - 10, 2 * PRX + 20, 2 * PRY + 20] as [number, number, number, number], when: { by: 'pud', is: kd } })),
      ...k.floor({ rx: 70 }).slice(0, 1),
      boot(far), foot(far), boot(near), foot(near),
      { name: 'shinF', svg: shin(-66, 120, -58, 186, 0), on: 'pd', placed: true, cell: 6, box: [-110, 90, 80, 110] as [number, number, number, number], when: { by: 'sq', is: 1 } },
      { name: 'coat', svg: coat, on: F.robe(0.2), deep: k.deep(deepLathe(B, v)), cell: 6, morph: [k.breath(0.03), FLARE] },
      { name: 'shinN', svg: shin(-30, 124, -22, 188, 1), on: 'pd', placed: true, cell: 6, box: [-66, 90, 80, 110] as [number, number, number, number], when: { by: 'sq', is: 1 } },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      HEAD,
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
      { name: 'splash', svg: splashArt(), on: 'pd', placed: true, cell: 6, box: [PX - 120, PY - 140, 240, 160] as [number, number, number, number], when: { by: 'spl', is: 1 } },
      { name: 'rain', svg: rainD, on: 'cl', placed: true, cell: 6, box: [-60, 20, 120, 120] as [number, number, number, number], when: { by: 'rain', is: 1 } },
      ...[0, 1, 2, 3, 4].map((m) => ({ name: `cloud${m}`, svg: cloudArt(m), on: 'cl', placed: true, cell: 5, box: cbox, when: { by: 'cm', is: m } })),
    ] as never;
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    const [well, face, hood] = HOOD.pieces(f, v, { paint: lit(T, 'cloth', COAT, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
    return [well, face, hood];
  },
  play: { open: OPEN, loop: LOOP, base: {}, beats, lag: {}, own(q) {
    const t = q.t, H = Array.from(q.P.head), hood: [number, number] = [H[9] + 100, H[10] - 30];
    // (stills: 0 the cloud ahead and above, drizzling, admiring itself; 1 jerked back; 2 on his hood, white and happy)
    const s = t < 0.6 ? 0 : t < 1.6 ? 1 : t < 2.6 ? 2 : 0;
    const pos: [number, number] = s === 0 ? [PX + 16, 30] : s === 1 ? [170, -120] : hood, sc = s === 2 ? 0.62 : 0.8;
    q.P.pd = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]); q.P.cl = mat([sc, 0, 0, 0, sc, 0, 0, 0, 1], [pos[0], pos[1], 0]);
    q.p.lg = s === 2 ? 0 : 1; q.p.sq = s === 2 ? 1 : 0; q.p.cm = s === 0 ? 0 : s === 1 ? 2 : 4; q.p.rain = s === 0 ? 1 : 0; q.p.pud = s === 0 ? 1 : s === 1 ? 2 : 3; q.p.spl = s === 1 ? 1 : 0; q.p.flare = s === 1 ? 1 : 0;
  }, faces: {
    joy: { xp: 'happy', gaze: [0.7, 0], act: { mouth: 'smile' } },
    grin: { xp: 'excited', gaze: [0.3, 0.6], act: { mouth: 'cheer' } },
    know: { xp: 'happy', gaze: [0.4, 0.5], act: { mouth: 'smile' } },
  }, mood: [[0, 'joy'], [0.6, 'grin'], [1.6, 'know'], [2.6, 'joy']],
  hands: [[[0, 'loose'], [0.6, 'open'], [1.6, 'fist'], [2.6, 'loose']], [[0, 'loose'], [0.6, 'open'], [1.6, 'fist'], [2.6, 'loose']]] },
};
void place; void mat;
