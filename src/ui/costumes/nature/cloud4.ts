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
const PAPER = '#CFCBE0';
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
    for (const [x, y] of E) { const sd = x < 0 ? 1 : -1; s += fill(`M${x - 5},${y - sd * 0.5}L${x + 5},${y + sd * 0.5}Q${x + 5},${y + 6} ${x},${y + 6.4}Q${x - 5},${y + 6} ${x - 5},${y - sd * 0.5}Z`, EYE)
; }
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
  return curl(ck, t) + mass([CLOUD_D], t, { dx: -9, dy: -11, hi: 3, glow: [-14, -30, 36], cast: [poly(oval(-40, 30, 24, 9, 24)), poly(oval(38, 32, 22, 9, 24))], over: bumps + belly }) + `<g transform="translate(0 2) scale(1.35)">${cloudFace(mood)}</g>`;
}
/** A big clear raindrop with a highlight. */
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${n(x)},${n(y - 9 * k)}C${n(x + 2 * k)},${n(y - 4 * k)} ${n(x + 6 * k)},${n(y)} ${n(x + 6 * k)},${n(y + 4 * k)}A${n(6 * k)},${n(6 * k)} 0 0 1 ${n(x - 6 * k)},${n(y + 4 * k)}C${n(x - 6 * k)},${n(y)} ${n(x - 2 * k)},${n(y - 4 * k)} ${n(x)},${n(y - 9 * k)}Z`;
  return mass([d], DROP, { dx: -1.5 * k, dy: -1.5 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.3 * k, 2.4 * k, 12)), '#FFFFFF', ' fill-opacity=".85"');
}

// ---------- the puddle and what it shows
const GROUND = 199, AXIS = GROUND - 14, PX = 40, PRX = 160, PRY = 64, PY = AXIS + PRY, SQX = -15, MIRY = 0.7;
const WATER = '#BCDDF2', WATER2 = '#E8F6FF', WET = '#8F88AC';
/** Squatting at the puddle's edge (local: x from his middle, y up from the floor, so negative): the two knees up under the
 *  coat, the boots side by side in front with their toe caps. Drawn once, used for him and (flipped) for his reflection. */
function lapArt(): string {
  const bootD = (x: number, y: number, tx: number) => `M${x - 14},${y}Q${x - 15},${y - 4} ${x - 14},${-14}Q${x - 14},${-2} ${x - 4},${-1}L${tx + 10},${-1}Q${tx + 24},${-2} ${tx + 24},${-10}Q${tx + 23},${-20} ${tx + 8},${-22}L${x + 14},${-24}L${x + 14},${y}Z`;
  const cap = (tx: number) => `M${tx + 4},${-2}Q${tx + 24},${-1} ${tx + 24},${-10}Q${tx + 23},${-19} ${tx + 6},${-21}Q${tx + 10},${-11} ${tx + 4},${-2}Z`;
  const boots = [[-40, -50, -36], [28, -46, 34]].map(([x, y, tx]) => mass([bootD(x, y, tx)], BOOT, { dx: -5, dy: -3, hi: 2.2, glow: [x - 4, y + 12, 16] }) + fill(cap(tx), '#FF8C7C', ` fill-opacity=".55"`) + `<path d="M${tx + 2},${-1}Q${tx + 8},${-12} ${tx + 6},${-21}" fill="none" stroke="${BOOT.ink}" stroke-width="1.6" stroke-opacity=".7"/>`).join('');
  const drape = 'M-70,-46Q-66,-74 -42,-76Q-20,-76 -10,-62Q2,-74 26,-72Q52,-70 56,-50Q60,-36 58,-26Q0,-16 -68,-26Q-72,-36 -70,-46Z';
  const knees = [`M-62,-56Q-50,-70 -32,-68`, `M6,-60Q22,-68 42,-62`].map((d) => `<path d="${d}" fill="none" stroke="${COAT.hi}" stroke-width="3.4" stroke-linecap="round" stroke-opacity=".75"/>`).join('');
  const fold = `<path d="M-12,-58Q-6,-44 -8,-28" fill="none" stroke="${COAT.sh}" stroke-width="2.4" stroke-linecap="round" stroke-opacity=".6"/>`;
  const stitch = `<path d="M-64,-31Q0,-21 54,-31" fill="none" stroke="${YEL.c}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  return boots + mass([drape], COAT, { dx: -6, dy: -8, hi: 2.6, glow: [-30, -70, 40], cast: ['M-70,-36Q0,-28 60,-36L60,-20L-70,-20Z'], over: knees + fold + stitch });
}
/** His reflection: the same squatting boy, drawn simply (hood with its yellow rim, his face, brown eyes, hair, smile, the two
 *  fists under his chin, the knees and boots), then flipped into the water. Local coords as lapArt. */
function mirrorBoy(skin: string, cloud: number): string {
  const body = mass(['M-46,-40Q-50,-80 -36,-100Q0,-110 36,-100Q50,-80 48,-40Z'], COAT, { dx: -5, dy: -5 });
  const arms = [[-40, -96, -28, -80], [36, -96, 8, -80]].map(([x0, y0, x1, y1]) => `<path d="M${x0},${y0}Q${(x0 + x1) / 2 + (x0 < 0 ? -14 : 14)},${y1 + 26} ${x1},${y1}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${x0},${y0}Q${(x0 + x1) / 2 + (x0 < 0 ? -14 : 14)},${y1 + 26} ${x1},${y1}" fill="none" stroke="${SLEEVE.c}" stroke-width="18" stroke-linecap="round"/>`).join('');
  const fists = [-26, 6].map((x) => fill(poly(oval(x, -82, 10, 9, 18)), skin, ` stroke="#7E3A2C" stroke-width="1.6"`)).join('');
  const hood = fill(poly(oval(-4, -134, 40, 42, 40)), COAT.c, ` stroke="${INK}" stroke-width="2"`) + fill(poly(oval(-16, -152, 14, 10, 24)), COAT.hi!, ' fill-opacity=".45"');
  const face = fill(poly(oval(0, -128, 29, 30, 40)), YEL.c, ` stroke="${YEL.ink}" stroke-width="1.6"`) + fill(poly(oval(0, -128, 24, 25, 36)), skin)
    + fill('M-22,-138Q-14,-156 6,-154Q22,-152 24,-136Q14,-146 -2,-144Q-14,-144 -22,-138Z', '#3A2418')
    + [-9, 9].map((x) => fill(poly(oval(x, -126, 5.2, 6.2, 18)), '#FFFFFF') + fill(poly(oval(x + 0.8, -125.5, 3.8, 4.8, 16)), '#7A4A1C') + fill(poly(oval(x + 1, -125, 2, 2.6, 12)), EYE) + fill(poly(oval(x - 0.6, -127.4, 1.1, 1.3, 8)), '#FFFFFF')).join('')
    + [-9, 9].map((x) => `<path d="M${x - 5},${-135}Q${x},${-138} ${x + 5},${-135}" fill="none" stroke="#3A2418" stroke-width="2" stroke-linecap="round"/>`).join('')
    + `<path d="M-6,-114Q1,-109 7,-114" fill="none" stroke="#7E3A2C" stroke-width="2" stroke-linecap="round"/>`;
  const cl = cloud >= 0 ? `<g transform="translate(110 -128) scale(.87)">${cloudArt(cloud)}</g>` : '';
  return lapArt() + body + hood + face + arms + fists + cl;
}
/** The puddle, lying on the floor right in front of his boots, its back edge on his floor line, a wet dark rim round it;
 *  inside by `kind`: 0 the cloud alone (proud), 1 broken: rings and pieces, 2 settling rings, 3 him alone, calm, 4 both. */
function puddleArt(kind: number, skin: string): string {
  const id = `cpPud${kind}`, clip = `<clipPath id="${id}"><ellipse cx="${PX}" cy="${PY}" rx="${PRX - 3}" ry="${PRY - 3}"/></clipPath>`;
  const wet = fill(poly(oval(PX, PY + 3, PRX + 16, PRY + 10, 72)), WET, ' fill-opacity=".38"') + fill(poly(oval(PX, PY + 2, PRX + 7, PRY + 4, 72)), WET, ' fill-opacity=".45"');
  const water = fill(poly(oval(PX, PY, PRX, PRY, 72)), WATER) + `<ellipse cx="${PX}" cy="${PY}" rx="${PRX}" ry="${PRY}" fill="none" stroke="${DROP.ink}" stroke-width="1.8" stroke-opacity=".55"/>`;
  // (the far half of the water mirrors the pale sky, the near half a little deeper)
  let inside = fill(poly(oval(PX, PY + PRY * 0.55, PRX * 1.05, PRY * 0.6, 48)), '#9CC8E8', ' fill-opacity=".45"');
  const flip = (x: number, art: string) => `<g transform="translate(${x} ${AXIS}) scale(1 ${-MIRY})">${art}</g>`;
  if (kind === 0) inside += flip(PX + 10, `<g transform="translate(0 -110) scale(1.0)">${cloudArt(1)}</g>`);
  if (kind === 3) inside += flip(SQX, mirrorBoy(skin, -1));
  if (kind === 4) inside += flip(SQX, mirrorBoy(skin, 4));
  if (kind === 1 || kind === 2) inside += [0.2, 0.42, 0.66, 0.9].map((k, i) => `<ellipse cx="${PX - 10}" cy="${PY - 8}" rx="${n(PRX * k)}" ry="${n(PRY * k)}" fill="none" stroke="${WATER2}" stroke-width="${kind === 1 ? 4 : 2.6}" stroke-opacity="${kind === 1 ? 0.9 : 0.75 - i * 0.12}"/>`).join('');
  // (paler and bluish: water over what it mirrors; ripples run through it)
  inside += fill(poly(oval(PX, PY, PRX, PRY, 72)), WATER, ' fill-opacity=".38"');
  if (kind >= 3 || kind === 0) inside += [-0.42, 0.05, 0.5].map((k, i) => { const y = PY + PRY * k, w = PRX * (0.75 - Math.abs(k) * 0.4); return `<path d="M${n(PX - w)},${n(y)}q${n(w / 4)},-4 ${n(w / 2)},0t${n(w / 2)},0t${n(w / 2)},0t${n(w / 2)},0" fill="none" stroke="#FFFFFF" stroke-width="${2.6 - i * 0.4}" stroke-linecap="round" stroke-opacity=".7"/>`; }).join('');
  const glint = `<path d="M${PX + 64},${PY - PRY * 0.62}Q${PX + 96},${PY - PRY * 0.52} ${PX + 112},${PY - PRY * 0.36}" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" stroke-opacity=".85"/>`;
  return clip + wet + water + `<g clip-path="url(#${id})">${inside}</g>` + glint;
}
/** The splash as his boots land: thick tongues of water with round ends left and right up to his hips, rings round the boots,
 *  and drops flying, some carrying a piece of the mirrored cloud. Local: x from where he lands. */
function splashArt(behind: boolean): string {
  const tongue = (bx: number, ang: number, len: number, w: number) => {
    // (a curved tongue of water: wide at the root, thinning, then a round drop at its end; bent a little outward)
    const r = (ang * Math.PI) / 180, ux = Math.cos(r), uy = -Math.sin(r), side = ux >= 0 ? 1 : -1;
    const C: P2[] = [], W: number[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, bend = side * 8 * u * u; C.push([bx + ux * len * u + bend, GROUND + uy * len * u + 6 * u * u]); W.push(w * (0.78 + 0.32 * Math.sin(Math.PI * u * 0.8))); }
    const tip = C[10];
    return mass([rope(C, W, true)], DROP, { dx: -2, dy: -2, hi: 2.2 }) + fill(poly(oval(tip[0] - ux * w * 0.3 - w * 0.12, tip[1] - uy * w * 0.3 - w * 0.1, w * 0.14, w * 0.22, 10)), '#FFFFFF', ' fill-opacity=".9"');
  };
  const back: [number, number, number, number][] = [[-24, 104, 56, 10], [24, 78, 60, 10]];
  const front: [number, number, number, number][] = [[-56, 140, 60, 11], [-42, 112, 74, 12], [50, 66, 72, 12], [62, 38, 58, 11]];
  if (behind) return back.map(([x, a, l, w]) => tongue(x, a, l, w)).join('');
  const rings = [44, 70].map((rx, i) => `<ellipse cx="0" cy="${GROUND + 4}" rx="${rx}" ry="${rx * 0.28}" fill="none" stroke="${WATER2}" stroke-width="${4 - i}" stroke-opacity=".9"/>`).join('');
  const bit = (x: number, y: number, k: number) => dropArt(x, y, k) + `<g transform="translate(${x} ${y + 3 * k}) scale(${0.075 * k} ${-0.06 * k})">${cloudArt(2)}</g>`;
  return rings + front.map(([x, a, l, w]) => tongue(x, a, l, w)).join('') + bit(-104, 96, 2.2) + bit(110, 84, 2) + dropArt(-80, 60, 1.3) + dropArt(92, 50, 1.2) + bit(-30, 70, 1.8) + dropArt(30, 58, 1.1);
}

const OPEN = 0, LOOP = 5;
const FRAME = new Frame(STANCE, [0, 32], [15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
const RAW: Raw[] = [
  // 0 stroll: chin up, chest out, eyes on the sky; front heel down with the toe up, back foot on its tip; arms swinging
  //   opposite to the legs, hands loose; one step before the puddle
  { body: { px: -170, py: -4, roll: 0, bend: -7, bend2: -4, hr: -20, hy: -4, tall: 1.02, x0: -142, x1: -196, y0: 0, y1: -4, heel0: -26, heel1: 40 }, hands: [{ at: [-236, 108], on: 'world', z: -20 }, { at: [-112, 112], on: 'world', z: 28 }] },
  // 1 stomp, the landing: both boots in the water, knees bent, arms flung up, coat flying up
  { body: { px: 30, py: 22, roll: -2, bend: 2, bend2: 0, hr: -6, hy: -4, tall: 0.95, x0: 10, x1: 50, y0: 0, y1: 0, heel0: 0, heel1: 0 }, hands: [{ at: [-62, 4], on: 'world', z: 6 }, { at: [136, -4], on: 'world', z: -4 }] },
  // 2 caught: frozen on one foot in the water, shoulders up, eyes shut, a hand up at the hood, the other out
  { body: { px: 30, py: -4, roll: 4, bend: 4, bend2: 2, hr: 8, hy: 0, tall: 0.94, x0: 20, x1: 62, y0: 0, y1: -40, heel0: 0, heel1: 20 }, hands: [{ at: [-56, 120], on: 'world', z: -10 }, { at: [84, 26], on: 'world', z: 40 }] },
  // 3 squat: on his heels at the puddle's edge, back upright, elbows on his knees, chin on both fists below the mouth
  { body: { px: -20, py: 34, roll: 0, bend: 4, bend2: 2, hr: 10, hy: 4, tall: 0.96, x0: 4, x1: -12, y0: 0, y1: 0, heel0: 40, heel1: 40 }, hands: [{ at: [-39, 122], on: 'world', z: 44 }, { at: [1, 122], on: 'world', z: 44 }] },
];
export const CB_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const P = CB_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(-1, 0.2, P[0]), at(0.8, 0.2, P[1]), at(1.8, 0.2, P[2]), at(2.8, 0.2, P[3]), at(4.8, 0.2, P[0])];

export const cloud4: Costume = {
  own: () => ({ cl: { on: 'world', at: [0, 0, 0] }, pd: { on: 'world', at: [0, 0, 0] }, spl: { on: 'world', at: [0, 0, 0] } }),
  id: 'cloud4', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [16, 44], high: 640 },
  body(f, F, k) {
    const v = F.view, B = COATL, legs = F.pose.legs, near = F.near, far = F.far, shade = headShade(f, v, F.pose, 2, 10), bodyD = B.outline(v, 48, HEMY);
    const mid = (p: number[], q: number[], t: number) => p.map((x, m) => x + (q[m] - x) * t) as [number, number, number];
    const boot = (i: 0 | 1) => {
      const [, kn, a] = legs[i], T = tube([mid(kn, a, -0.2), mid(kn, a, 0.4), mid(kn, a, 0.95)], [17, 16, 15], v, 8), top = v.at(mid(kn, a, 0.08)), dn = v.at(mid(kn, a, 0.3)), ang = (Math.atan2(dn[1] - top[1], dn[0] - top[0]) * 180) / Math.PI - 90;
      const band = `<g transform="translate(${n(top[0])},${n(top[1])}) rotate(${n(ang)})"><path d="M-18.5,-6Q0,-9 18.5,-6L18,6Q0,9.5 -18,6Z" fill="#A8222A" stroke="${BOOT.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${i ? 9 : -14},-8l5,0l0,7l-5,0Z" fill="${YEL.c}" stroke="${YEL.ink}" stroke-width="1.6"/></g>`;
      return { name: `boot${i}`, svg: mass([T], BOOT, { dx: -6, dy: -2, hi: 2.4 }) + band, on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 7, when: { by: 'lg', is: 1 } };
    };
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
      ...[0, 1, 2, 3, 4].map((kd) => ({ name: `pud${kd}`, svg: puddleArt(kd, skinC), on: 'pd', placed: true, cell: 6, box: [PX - PRX - 24, PY - PRY - 16, 2 * PRX + 48, 2 * PRY + 32] as [number, number, number, number], when: { by: 'pud', is: kd } })),
      ...k.floor({ rx: 70 }).slice(0, 1),
      { name: 'splashB', svg: splashArt(true), on: 'spl', placed: true, cell: 6, box: [-120, 80, 240, 140] as [number, number, number, number], when: { by: 'spl', is: 1 } },
      boot(far), { ...foot(far), when: { by: 'lg', is: 1 } }, boot(near), { ...foot(near), when: { by: 'lg', is: 1 } },
      { name: 'coat', svg: coat, on: F.robe(0.2), deep: k.deep(deepLathe(B, v)), cell: 6, morph: [k.breath(0.03), FLARE] },
      { name: 'lap', svg: `<g transform="translate(${SQX} ${GROUND})">${lapArt()}</g>`, on: 'pd', placed: true, cell: 6, box: [SQX - 80, GROUND - 90, 160, 100] as [number, number, number, number], when: { by: 'sq', is: 1 } },
      { name: 'splashF', svg: splashArt(false), on: 'spl', placed: true, cell: 6, box: [-150, 40, 300, 180] as [number, number, number, number], when: { by: 'spl', is: 1 } },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      HEAD,
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
      { name: 'rainH', svg: [dropArt(-48, 44, 1.2), dropArt(46, 50, 1.25), dropArt(-14, 34, 1.1)].join(''), on: 'cl', placed: true, cell: 6, box: [-60, 20, 120, 60] as [number, number, number, number], when: { by: 'rain', is: 2 } },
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
    const t = q.t, H = Array.from(q.P.head);
    // (stills: 0 stroll, the cloud ahead and higher admiring itself; 1 the landing, the cloud jerked back; 2 the shower, swollen
    //  and dark over his hood; 3 the settle, sulking half-turned away; 4 together, on his shoulder)
    const s = Math.max(0, Math.min(4, Math.floor(t)));
    const I = (k: number, sx = k) => [sx, 0, 0, 0, k, 0, 0, 0, 1];
    const pos: [number, number] = [[PX + 30, -60], [196, -96], [H[9] + 6, H[10] - 150], [SQX - 150, -20], [H[9] + 118, H[10] - 40]][s] as [number, number];
    const sc = [1.12, 1.12, 1.45, 1.12, 0.87][s];
    q.P.pd = mat(I(1), [0, 0, 0]); q.P.spl = mat(I(1), [30, 0, 0]); q.P.cl = mat(I(sc, s === 3 ? -sc : sc), [pos[0], pos[1], 0]);
    q.p.lg = s >= 3 ? 0 : 1; q.p.sq = s >= 3 ? 1 : 0; q.p.cm = [1, 2, 3, 3, 4][s]; q.p.rain = s === 0 ? 1 : s === 2 ? 2 : 0;
    q.p.pud = [0, 1, 2, 3, 4][s]; q.p.spl = s === 1 ? 1 : 0; q.p.flare = s === 1 ? 1 : 0;
  }, faces: {
    sky: { xp: 'happy', gaze: [0.6, 0], act: { mouth: 'smile' } },
    grin: { xp: 'excited', gaze: [0.2, 0.5], act: { mouth: 'cheer' } },
    shut: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [0.88, 0.88], r: [0.88, 0.88], arch: 0, shut: true } } },
    wait: { xp: 'think', gaze: [0.5, 0.6], act: { mouth: 'side' } },
    know: { xp: 'happy', gaze: [0.5, 0.55], act: { mouth: 'smile' } },
  }, mood: [[0, 'sky'], [1, 'grin'], [2, 'shut'], [3, 'wait'], [4, 'know']],
  hands: [[[0, 'loose'], [1, 'open'], [2, 'loose'], [3, 'fist']], [[0, 'loose'], [1, 'open'], [2, 'open'], [3, 'fist']]] },
};
void place; void mat;
