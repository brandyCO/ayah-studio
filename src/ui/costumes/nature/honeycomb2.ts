// The Honeycomb (rare), worn by a boy. Black outline: a fat six-sided barrel of comb with honey brimming over its rim
// and running down in thick drips, a round hood with honey poured over its crown. Two materials: pale wax comb and deep
// glossy honey (slow, sticky, shiny: nobody else in the set has it).
// He is greedy and the honey has a will of its own: a drip stretches down towards his mouth, and snaps back onto his nose.
// It arrives the way honey does: poured from above, and it sets into shape.
import { Lathe, View, fill, inside, mass, oval, poly, rope, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { gripHand } from '../hands';
import { elbowFolds } from '../kit/stuff';
import { step, weight } from '../kit/steps';
import { Hood, bareFace, bareDeep, legTube, padFoot, woolCuff, openTo } from '../kit/parts';
import { acting, mouthAt } from '../kit/build';

const WAX: Tone = { c: '#F8CF5E', sh: '#B8741A', op: 0.42, hi: '#FFEBA8' }, HONEY: Tone = { c: '#EE8A0C', sh: '#8E3A04', op: 0.5, hi: '#FFE7A6' }, GLOW = '#FFC23A', DEEP = '#B45204';
const SLEEVE: Tone = { c: '#FFF2D8', sh: '#C9925A', op: 0.4, ink: '#9A5410', inkW: 1.5 }, CUFF: Tone = { c: '#F2B23C', sh: '#A8641A', op: 0.4, hi: '#FFD98A' }, STOCK: Tone = { c: '#7A4318', sh: '#3E1E08', op: 0.5, hi: '#9C5A26' };
const BOOT: Tone = { c: '#5C3214', sh: '#2A1406', op: 0.5, hi: '#8A5630' };
const PAPER = '#9BE0DA', CELL = '#D9952A', SHINE = '#FFF6D8', CREAM: Tone = { c: '#FCE7AE', sh: '#C98A22', op: 0.4, hi: '#FFF6D8' };
const WOOD: Tone = { c: '#9A5B2A', sh: '#4E2A10', op: 0.55, hi: '#C98A52' }, DIP = -118;
/** Where the dipper is held, and which way the forearm goes there. */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 21, w[1] + Math.sin(a) * 21] as P2 }; };
/** Where the honey leaves the dipper. */
const dipTip = (at: P2, deg: number): P2 => { const r = (deg * Math.PI) / 180, K = 1.3, u = 68, w = -15; return [at[0] + (u * Math.cos(r) - w * Math.sin(r)) * K, at[1] + (u * Math.sin(r) + w * Math.cos(r)) * K]; };
/** The wooden honey dipper: a handle, then the grooved knob, coated, a thread of honey running off it. */
function dipperArt(at: P2, deg: number): string {
  const r = (deg * Math.PI) / 180, K = 1.3, T = (u: number, w: number): P2 => [at[0] + (u * Math.cos(r) - w * Math.sin(r)) * K, at[1] + (u * Math.sin(r) + w * Math.cos(r)) * K];
  const P = (q: [number, number][]) => `M${q.map(([u, w]) => T(u, w).map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
  const handle = P([[-24, -3.4], [44, -3.8], [44, 3.8], [-24, 3.4]]), end = poly(oval(...T(-24, 0), 4.6, 4.6, 20));
  const ell = (u0: number, ru: number, rw: number) => `M${Array.from({ length: 24 }, (_, j) => { const a = (j / 24) * 2 * Math.PI; return T(u0 + Math.cos(a) * ru, Math.sin(a) * rw).map((n) => n.toFixed(1)).join(','); }).join('L')}Z`;
  const knob = [0, 1, 2, 3].map((i) => ell(48 + i * 9, 6.5, 10.5 + (i === 1 || i === 2 ? 2 : 0))).join('') + P([[40, -4.2], [52, -6], [52, 6], [40, 4.2]]);
  const coat = `M${T(46, -2).join(',')}Q${T(48, -15).join(' ')} ${T(62, -15).join(' ')}Q${T(74, -17).join(' ')} ${T(84, -12).join(' ')}Q${T(90, -4).join(' ')} ${T(84, 1).join(' ')}Q${T(66, 4).join(' ')} ${T(46, -2).join(' ')}Z`;
  const g = T(56, -10), g2 = T(78, -11);
  const grooves = [0, 1, 2].map((i) => { const a = T(56.5 + i * 9, -11), b = T(56.5 + i * 9, 11); return `M${a[0]},${a[1]}L${b[0]},${b[1]}`; }).join('');
  return mass([handle, end], WOOD, { dx: 3, dy: 3 }) + mass([knob], WOOD, { dx: 3, dy: 3 }) + `<path d="${grooves}" stroke="${WOOD.sh}" stroke-width="2.4" stroke-opacity=".7"/>` + mass([coat], HONEY, { dx: 3, dy: 4 })
    + `<path d="M${g[0]},${g[1]}L${g2[0]},${g2[1]}" stroke="${SHINE}" stroke-width="3.6" stroke-linecap="round"/>`;
}

/** The hood: round, snug round his face. */
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 26, 25, 0, -4], [-86, 46, 44, 0, -3], [-60, 62, 60, 0, -2], [-20, 70, 66, 0, 0], [22, 70, 64, 0, 1], [46, 62, 56, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: { c: '#5A2406', sh: '#2E1002', op: 0.5, hi: '#7E3A0A' }, open: [52, 53, 6], rim: [59, 60, 6], rimTone: { c: '#FFE7A0', sh: '#C98A22', op: 0.4, hi: '#FFF6D2' }, lining: '#7A3A08', well: '#9C5212', sh: [-22, -10] });

/** The cell he lives in: ONE big six-sided comb cell standing on its point, from his knees to above his head, deep like a
 * box; he leans out of its front opening. Pale wax at the front edges, dark warm honey-brown inside, so his face stands out. */
const MIDV: V3 = [0, 112, 0];
const HO: P2[] = [[0, -200], [138, -120], [138, 74], [0, 152], [-138, 74], [-138, -120]];
const HI: P2[] = [[0, -152], [100, -94], [100, 44], [0, 102], [-100, 44], [-100, -94]];
const pd = (q: P2[]) => `M${q.map(([x, y]) => `${x},${y}`).join('L')}Z`;
const OUT_D = pd(HO), IN_D = pd(HI), RIM_D = OUT_D + IN_D;
/** How deep the box goes, as seen from where we stand: its back edge moved this far. */
const DEPTH: P2 = [24, -8], BACK = (q: P2[], k: number, c: P2): P2[] => q.map(([x, y]) => [c[0] + (x - c[0]) * k + DEPTH[0] * 1.6, c[1] + (y - c[1]) * k + DEPTH[1] * 1.6]);
const WAXF: Tone = { c: '#FFE7A0', sh: '#D99A34', op: 0.55, hi: '#FFF6D2', ink: '#B8741A', inkW: 1.6 };
const HONEYI: Tone = { ...HONEY, ink: '#6E2A02', inkW: 1.4 };
const yOn = (L: P2[], x: number) => { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; if ((x - a[0]) * (x - b[0]) <= 0) return a[1] + ((b[1] - a[1]) * (x - a[0])) / ((b[0] - a[0]) || 1); } return Math.abs(x - L[0][0]) < Math.abs(x - L[L.length - 1][0]) ? L[0][1] : L[L.length - 1][1]; };
/** Honey glazed over the roof of the cell: its top swells a little over the outline, its lower edge follows the roof down
 * and drips [x, length, half width] hang from it, as ONE outline. */
/** The lower edge of the glaze: thick at the left corner, thin over the top, running down both sides. */
const LOW: P2[] = [[152, -66], [134, -96], [104, -112], [58, -142], [0, -166], [-52, -150], [-104, -108], [-136, -86], [-150, -52]];
function roofHoney(drips: [number, number, number][]): string {
  const low = LOW;
  let d = `M-150,-52C-158,-96 -156,-126 -140,-136Q-74,-178 -8,-216Q0,-222 8,-216Q76,-180 140,-136C158,-126 160,-96 152,-66`;
  const ds = [...drips].sort((a, b) => b[0] - a[0]);
  let last = 152;
  // (the honey meets the wax between two drips in a round U, never a sharp pale spike)
  const fl = (k: number) => { const xs = ds.map(([x, , w]) => [x - w, x + w]); const gapR = k === 0 ? 99 : xs[k - 1][0] - xs[k][1], gapL = k === ds.length - 1 ? 99 : xs[k][0] - xs[k + 1][1]; return [Math.max(4, Math.min(14, gapR / 2 - 1)), Math.max(4, Math.min(14, gapL / 2 - 1))]; };
  let k = -1;
  for (const [x, len, w] of ds) {
    k++; const [fr, fL0] = fl(k), fL = Math.max(1, Math.min(fL0, x - w - low[low.length - 1][0]));
    for (const p of low) if (p[0] < last && p[0] > x + w + fr) d += `L${p[0]},${p[1]}`;
    const yb = yOn(low, x), y1 = yb + len;
    d += x + w + fr >= low[0][0] ? `L${x + w},${Math.max(yb + 6, low[0][1]).toFixed(1)}C` : `L${x + w + fr},${yOn(low, x + w + fr).toFixed(1)}Q${x + w},${yOn(low, x + w).toFixed(1)} ${x + w},${(yOn(low, x + w) + fr).toFixed(1)}C`;
    d += `${x + w * 0.9},${(yb + len * 0.55).toFixed(1)} ${x + w * 1.25},${(y1 - w).toFixed(1)} ${x + w * 1.1},${(y1 - w * 0.4).toFixed(1)}A${w * 1.1},${w * 1.1} 0 0 1 ${x - w * 1.1},${(y1 - w * 0.4).toFixed(1)}C${x - w * 1.25},${(y1 - w).toFixed(1)} ${x - w * 0.9},${(yb + len * 0.55).toFixed(1)} ${x - w},${(yOn(low, x - w) + fL).toFixed(1)}Q${x - w},${yOn(low, x - w).toFixed(1)} ${x - w - fL},${yOn(low, x - w - fL).toFixed(1)}`;
    last = x - w - fL;
  }
  for (const p of low) if (p[0] < last) d += `L${p[0]},${p[1]}`;
  return d + 'Z';
}
/** Where the light passes through honey: the round end of a drip glows gold, a hard white streak on its lit side. */
const glowDrop = (x: number, y1: number, w: number) => `<ellipse cx="${x + w * 0.1}" cy="${y1 - w * 0.9}" rx="${(w * 0.78).toFixed(1)}" ry="${(w * 0.95).toFixed(1)}" fill="${GLOW}"/><ellipse cx="${x + w * 0.2}" cy="${y1 - w * 0.75}" rx="${(w * 0.4).toFixed(1)}" ry="${(w * 0.5).toFixed(1)}" fill="#FFE07A"/>`
  + `<path d="M${x - w * 0.55},${y1 - w * 1.6}Q${x - w * 0.72},${y1 - w * 1.0} ${x - w * 0.5},${y1 - w * 0.55}" stroke="#FFFFFF" stroke-width="${Math.max(2.4, w * 0.3).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
const ROOF: [number, number, number][] = [[-135, 58, 11], [-70, 40, 13], [30, 22, 9], [100, 64, 14], [143, 70, 9]];
/** The long drip at his right edge: honey on a chain, so it lags and swings late after every move. */
const DRIP: P2[] = [[150, -40], [151, -12], [152, 14], [152, 38]];
/** Shared wax between the little cell and the comb's wall: the two grew together. */
function bridge(x: number, y: number): string {
  const r = 26, at = (k: number, rr: number): P2 => { const a = ((60 * k - 90) * Math.PI) / 180; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; }, [a, b, c] = [at(5, r), at(4, r), at(3, r)];
  const d = `M${a[0] + 4},${a[1] - 6}L${b[0]},${b[1]}L${c[0] + 4},${c[1] + 6}Q${x - 52},${y + 22} ${x - 58},${y + 4}Q${x - 56},${y - 18} ${a[0] + 4},${a[1] - 6}Z`;
  return `<path d="${d}" fill="${WAXF.c}" stroke="${WAXF.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${b[0] - 6},${b[1] - 10}Q${x - 44},${y - 4} ${x - 46},${y + 10}" stroke="#C98A2A" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
}
/** The little empty cell stuck to his side, with a bite out of it (his). */
function bitten(x: number, y: number): string {
  const r = 26, at = (k: number, rr: number): P2 => { const a = ((60 * k - 90) * Math.PI) / 180; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; };
  const V = [0, 1, 2, 3, 4, 5].map((k) => at(k, r)), mixP = (p: P2, q: P2, u: number): P2 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  // (the corner at the upper right is bitten off: a round notch with two little tooth bumps)
  const a0 = mixP(V[1], V[0], 0.62), a1 = mixP(V[1], V[2], 0.62), m = mixP(a0, a1, 0.5), n = [m[0] - 7, m[1] + 7];
  const f = (p: P2 | number[]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const cell = `M${f(V[0])}L${f(a0)}Q${f([a0[0] - 6, a0[1] + 8])} ${f([n[0] + 2, n[1] - 3])}Q${f([n[0] - 3, n[1] + 1])} ${f([n[0] + 3, n[1] + 4])}Q${f([a1[0] - 8, a1[1] - 4])} ${f(a1)}L${f(V[2])}L${f(V[3])}L${f(V[4])}L${f(V[5])}Z`;
  const hole = hex(x - 2, y + 2, r - 9);
  return `<path d="${cell}" fill="${WAXF.c}" stroke="${WAXF.ink}" stroke-width="2.6" stroke-linejoin="round"/>` + fill(hole, '#6A2C06') + fill(hex(x - 2, y + 6, r - 15), '#9C4A0C')
    + `<path d="M${f([V[5][0] + 4, V[5][1] + 3])}L${f([V[0][0] - 2, V[0][1] + 5])}" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>`;
}
/** The two long side drips run on when the cell stops: points below each drip's root move down, more the further down. */
const sag = { by: 'sag', d: (p: V3): V3 => { let dy = 0; for (const i of [0, 4]) { const [x, len, w] = ROOF[i], top = yOn(LOW, x) + DROP, k = Math.max(0, 1 - Math.abs(p[0] - x) / (w * 2.2)), u = Math.max(0, Math.min(len + w, p[1] - top)); dy += 0.13 * u * k * k; } return [0, dy, 0]; } };
/** How far the cell sits below his shoulders, so his arms come up out of the opening and over its sill. */
const DROP = 18;
function barrelArt(): string {
  // (the side of the box we see, turned a little: the outline again, moved back, in the wax's own shade)
  const side = pd(HO.map(([x, y]) => [x + DEPTH[0], y + DEPTH[1]] as P2));
  const sideArt = fill(side, '#C07A1E') + inside(side, fill(`M60,-260L260,-260L260,260L60,260Z`, '#9C5A12', ' fill-opacity=".55"'));
  // (inside: the walls run back into the dark; the far ones catch the light from the opening, the near ones are deep)
  const c: P2 = [0, -16], BK = BACK(HI, 0.74, c);
  const walls = HI.map((p, i) => { const q = HI[(i + 1) % 6], bq = BK[(i + 1) % 6], bp = BK[i]; return [pd([p, q, bq, bp]), i] as [string, number]; });
  const wallC = ['#7A3608', '#5A2404', '#4A1C02', '#5E2604', '#8E4610', '#9A5216'];
  const inner = fill(IN_D, '#3E1602') + walls.map(([d, i]) => fill(d, wallC[i])).join('') + fill(pd(BK), '#35120A')
    // (a warm glow round where he sits, as if lit by the honey)
    + `<ellipse cx="-6" cy="10" rx="96" ry="118" fill="#B45A10" fill-opacity=".35"/>`
    // (his chest fills the opening down behind the rim; he sits deeper than the wax, so it darkens towards the rim, most at the bottom corner)
    + mass([`M-106,132Q-108,70 -72,52Q-40,42 0,47Q40,42 72,52Q108,70 106,132Z`], SLEEVE, { dx: 12, dy: 9, over: inside(`M-106,132Q-108,70 -72,52Q-40,42 0,47Q40,42 72,52Q108,70 106,132Z`, `<path d="M-104,40L0,100L104,40" fill="none" stroke="#EBC890" stroke-width="30" stroke-opacity=".7" stroke-linejoin="round"/><ellipse cx="0" cy="104" rx="30" ry="18" fill="#C98E4C" fill-opacity=".55"/>`) });
  // (the front edge: pale wax, bevelled: the upper edges catch the light, the lower right ones turn into shade)
  const bev = HO.map((p, i) => { const q = HO[(i + 1) % 6], qi = HI[(i + 1) % 6], pi = HI[i]; return [pd([p, q, qi, pi]), i] as [string, number]; });
  const bevC = ['#FFF0BE', '#F2C35A', '#E0A23C', '#F0BE58', '#FFE7A0', '#FFF4CC'];
  const rim = bev.map(([d, i]) => fill(d, bevC[i])).join('')
    + `<path d="${OUT_D}" fill="none" stroke="${WAXF.ink}" stroke-width="3.2" stroke-linejoin="round"/><path d="${IN_D}" fill="none" stroke="#9C5A12" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M-128,-112L0,-188" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-opacity=".8"/>`
    // (where the facets meet: faint lines, like a pressed wax edge)
    + HO.map((p, i) => `<path d="M${p[0]},${p[1]}L${HI[i][0]},${HI[i][1]}" stroke="${WAXF.sh}" stroke-width="1.6" stroke-opacity=".6"/>`).join('');
  const glow = ROOF.map(([x, len, w]) => `<ellipse cx="${x}" cy="${(yOn(LOW, x) + len * 0.45).toFixed(1)}" rx="${(w * 2.4).toFixed(1)}" ry="${(len * 0.55 + 10).toFixed(1)}" fill="#FFD24A" fill-opacity=".38"/>`).join('');
  const honey = mass([roofHoney(ROOF)], HONEYI, { dx: 5, dy: 6 })
    + `<path d="M-120,-124L-4,-192" stroke="#FFD85A" stroke-width="9" stroke-linecap="round" stroke-opacity=".7"/><path d="M-96,-132L-30,-172" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>`
    + ROOF.map(([x, len, w]) => glowDrop(x, yOn(LOW, x) + len, w)).join('');
  return `<g transform="translate(0 ${DROP})">` + sideArt + inside(IN_D, inner) + rim + inside(OUT_D, glow) + honey + '</g>';
}

/** One six-sided cell, pointy at top and bottom. */
const hex = (x: number, y: number, r: number) => `M${[0, 1, 2, 3, 4, 5].map((i) => { const a = ((60 * i - 90) * Math.PI) / 180; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`;
/** A fat drip hanging from y0 down to y0 + len, w wide. */
const drip = (x: number, y0: number, len: number, w: number) => `M${x - w},${y0}C${x - w},${y0 + len * 0.55} ${x - w * 1.25},${y0 + len - w} ${x - w * 1.1},${y0 + len - w * 0.4}A${w * 1.1},${w * 1.1} 0 0 0 ${x + w * 1.1},${y0 + len - w * 0.4}C${x + w * 1.25},${y0 + len - w} ${x + w},${y0 + len * 0.55} ${x + w},${y0}Z`;
void RIM_D;

/** The honey pot he hugs under his arm: a fat clay pot, honey brimming over its lip. */
const POT: P2 = [98, 96];
function potArt(): string {
  const [x, y] = POT, CLAY: Tone = { c: '#B5652E', sh: '#5E2A0E', op: 0.5, hi: '#E08E52' };
  const body = `M${x - 22},${y - 22}Q${x - 40},${y - 4} ${x - 34},${y + 18}Q${x - 26},${y + 36} ${x},${y + 36}Q${x + 26},${y + 36} ${x + 34},${y + 18}Q${x + 40},${y - 4} ${x + 22},${y - 22}Z`;
  const lip = poly(oval(x, y - 24, 26, 7, 30)), band = `M${x - 36},${y + 2}Q${x},${y + 12} ${x + 36},${y + 2}L${x + 36},${y + 9}Q${x},${y + 19} ${x - 36},${y + 9}Z`;
  const honey = `M${x - 24},${y - 26}Q${x},${y - 38} ${x + 24},${y - 26}L${x + 22},${y - 20}L${x + 10},${y - 20}L${x + 10},${y - 6}A5,5 0 0 1 ${x},${y - 6}L${x},${y - 20}L${x - 14},${y - 20}L${x - 14},${y - 12}A5,5 0 0 1 ${x - 24},${y - 12}Z`;
  return mass([body], CLAY, { dx: -8, dy: -4 }) + fill(band, '#E8B24A') + mass([lip], CLAY, { dx: 0, dy: -3 }) + mass([honey], HONEY, { dx: 3, dy: 3 }) + `<ellipse cx="${x - 4}" cy="${y - 30}" rx="8" ry="2.4" fill="${SHINE}"/><circle cx="${x + 6}" cy="${y - 9}" r="1.8" fill="${SHINE}"/>`;
}

/** The thread of honey, as it hangs at rest: 100 long straight down from the dipper; its bone stretches and turns it. */
function strandArt(F: { own: Record<string, { at: number[] }> }): string { const [x, y] = F.own.strand.at; return mass([`M${x + 7},${y + 2}A7,7 0 0 0 ${x - 7},${y + 2}C${x - 4.5},${y + 30} ${x - 4},${y + 70} ${x - 5.5},${y + 100}L${x + 5.5},${y + 100}C${x + 4},${y + 70} ${x + 4.5},${y + 30} ${x + 7},${y + 2}Z`], HONEY, { dx: 2, dy: 0 }) + `<path d="M${x - 1.6},${y + 6}L${x - 1.2},${y + 80}" stroke="${SHINE}" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".8"/>`; }
/** The drop at its end. */
function blobArt(F: { own: Record<string, { at: number[] }> }): string { const [x, y] = F.own.blob.at; return mass([`M${x},${y - 16}C${x + 7},${y - 8} ${x + 13},${y - 3} ${x + 13},${y + 5}A13,13 0 0 1 ${x - 13},${y + 5}C${x - 13},${y - 3} ${x - 7},${y - 8} ${x},${y - 16}Z`], HONEY, { dx: 3, dy: 4 }) + `<ellipse cx="${x - 5}" cy="${y + 2}" rx="3.2" ry="4.4" fill="${SHINE}"/>`; }

/** How he stands: greedy and pleased, one hand patting the comb on his tummy, the other held out for more. */
const STANCE: Stance<SuitPose> = { deg: -20, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 12, chest: -10, hips: -0.12, shoulders: 0.14 },
  arms: [{ s: [-40, 82, 0], e: [-94, 64, 12], h: [-102, 24, 20], hand: 'grip' }, { s: [40, 82, 0], e: [92, 122, 14], h: [138, 66, 30], hand: 'palm' }],
  legs: [[[-18, 156, 2], [-26, 178, 12], [-24, 199, 4]], [[18, 156, 0], [28, 176, 12], [30, 199, 0]]], feet: [{ yaw: -10 }, { yaw: 24 }],
  head: { x: 0, turn: -6, tilt: 16, gaze: [-0.7, -0.75] },
} };

const OPEN = 2.4, LOOP = 8, GROUND = 201;
/** Where on his face the honey goes (in the head's own measure). */
const NOSE: [number, number, number] = [9, 20, 70], MOUTH: [number, number, number] = [13, 41, 70];
/** The round: he lifts the dipper over his head; a drop forms and stretches, slow and thick, all the way down to his open
 * mouth, and just before it gets there it snaps back and lands on his nose. He flinches, goes cross-eyed at it, shakes:
 * it sticks. Then it slides down, slowly, into his mouth after all. Bliss. */
const T = { lift: 0.2, form: 0.8, reach: 2.6, snap: 3.0, look: 3.5, shake: 4.25, shake2: 4.85, slide: 5.4, gulp: 6.05, pat: 6.4, back: 7.2 };
const LIFT: Pose = { px: -6, roll: -5, bend: -4, hp: 5, hr: -2, heel0: 10, heel1: 10, py: -3, a0: 206, b0: 258, a1: 46, b1: 360, tall: 1.02 };
const WAIT: Pose = { px: -8, py: -6, roll: -6, bend: -6, hp: 7, hr: -3, heel0: 26, heel1: 26, a0: 208, b0: 260, tall: 1.03, hh: -2 };
const FLINCH: Pose = { px: 22, py: 4, roll: 10, bend: 8, hp: 2, hr: 3, heel0: 0, heel1: 0, a0: 206, b0: 256, a1: 52, b1: 374, tall: 0.95, s0: -6, s1: -6 };
const CROSS: Pose = { px: 8, py: 2, roll: 2, bend: 2, hp: -10, hr: 2, a0: 204, b0: 256, a1: 20, b1: 198, tall: 0.98 };
const OPENW: Pose = { px: 0, py: 1, roll: 0, bend: -2, hp: -4, hr: 0, a0: 204, b0: 256, tall: 1 };
const BLISS: Pose = { px: 0, py: -3, roll: -2, bend: -3, hp: 8, hr: -6, a0: 204, b0: 256, a1: 4, b1: 218, tall: 1.04, s0: -4, s1: -4 };
/** A pose with his weight over one leg, on top of what it already does: the cell is heavy, so the hips carry it. */
const W = (P: Pose, on: 0 | 1, k: number): Pose => { const w = weight(on, k); return { ...P, ...Object.fromEntries(Object.entries(w).map(([key, x]) => [key, (P[key] ?? 0) + x])) }; };
const beats: Move[] = [
  // (the opening: a thick stream pours onto the floor and pools; out of the pool he wells up, stretched like honey
  // drawn on a spoon, and sets, slowly, into shape)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -560, tall: 1.3, press: 0 } },
  { at: 0.95, in: 0.34, feel: 'drift', to: { up: 0, tall: 1.28 } },
  { at: 1.28, in: 0.16, feel: 'soft', to: { tall: 0.86, py: 3, press: 0.06 } },
  { at: 1.44, in: 0.4, feel: 'soft', to: { tall: 1.08, py: -2, press: 0 } },
  { at: 1.84, in: 0.36, feel: 'soft', to: { tall: 0.97, py: 1 } },
  { at: 2.2, in: 0.18, feel: 'soft', to: { tall: 1, py: 0 } },
  // (the round)
  { at: OPEN + T.lift, in: 0.45, feel: 'soft', to: W(LIFT, 1, 1.6), lag: { b0: 0.06, hp: 0.05 } },
  { at: OPEN + T.form + 0.2, in: 0.5, feel: 'soft', to: W(WAIT, 0, 1.4) },
  { at: OPEN + T.form + 0.75, in: 0.45, feel: 'soft', to: { px: -2, roll: -1, hr: 2 } },
  { at: OPEN + T.form + 1.2, in: 0.45, feel: 'soft', to: { px: -10, roll: -8, hr: -4 } },
  { at: OPEN + T.form + 1.65, in: 0.4, feel: 'soft', to: { px: -5, roll: -4, hr: 0, py: -2, heel0: 22, heel1: 22 } },
  { at: OPEN + T.snap, in: 0.09, feel: 'snap', to: { ...W(FLINCH, 0, 1.8), py: -9 }, lag: { hp: 0.02 } },
  { at: OPEN + T.snap + 0.14, in: 0.14, feel: 'soft', to: { py: 6, tall: 0.92 } },
  { at: OPEN + T.snap + 0.3, in: 0.2, feel: 'soft', to: { py: 2, tall: 0.96 } },
  { at: OPEN + T.look, in: 0.3, feel: 'soft', to: W(CROSS, 1, 1.6) },
  // (his free hand creeps up for the drop on his nose and stops short, twice: he daren't touch it)
  { at: OPEN + T.look + 0.32, in: 0.16, feel: 'soft', to: { a1: 16, b1: 204 } },
  { at: OPEN + T.look + 0.5, in: 0.2, feel: 'soft', to: { a1: 21, b1: 196 } },
  // (two big shakes, each held at its end, his hand gripping the rim)
  { at: OPEN + T.shake, in: 0.16, feel: 'soft', to: { hr: 15, roll: 10, px: 16, twist: 9, a1: 21.7, b1: 302 } },
  { at: OPEN + T.shake + 0.18, in: 0.3, feel: 'soft', to: { hr: 12, roll: 8, px: 14, twist: 7 } },
  { at: OPEN + T.shake2, in: 0.16, feel: 'soft', to: { hr: -15, roll: -10, px: -2, twist: -9 } },
  { at: OPEN + T.shake2 + 0.18, in: 0.3, feel: 'soft', to: { hr: -11, roll: -7, px: 0, twist: -6 } },
  { at: OPEN + T.slide, in: 0.5, feel: 'soft', to: W(OPENW, 0, 1.5) },
  { at: OPEN + T.gulp, in: 0.14, feel: 'pop', to: W(BLISS, 1, 1.8) },
  { at: OPEN + T.pat, in: 0.14, feel: 'soft', to: { b1: 230, a1: 8 } },
  { at: OPEN + T.pat + 0.2, in: 0.16, feel: 'soft', to: { b1: 216, a1: 3 } },
  { at: OPEN + T.pat + 0.4, in: 0.14, feel: 'soft', to: { b1: 230, a1: 8 } },
  { at: OPEN + T.pat + 0.6, in: 0.18, feel: 'soft', to: { b1: 218, a1: 4 } },
  { at: OPEN + T.back, in: 0.7, feel: 'soft', to: 'rest' },
  // (his feet carry the heavy cell: a step with most changes, each landing with the weight; back in place at rest, the back foot up again)
  ...step(0, OPEN + T.lift, -14, { in: 0.3 }), ...step(1, OPEN + T.form + 0.2, 10, { in: 0.3 }), ...step(0, OPEN + T.form + 1.2, -8),
  ...step(1, OPEN + T.snap, 18, { in: 0.12 }), ...step(0, OPEN + T.look, 6), ...step(1, OPEN + T.shake, 12, { in: 0.16 }), ...step(0, OPEN + T.shake2, -8, { in: 0.16 }),
  ...step(0, OPEN + T.slide, -10, { in: 0.34 }), ...step(1, OPEN + T.gulp, 12, { in: 0.16 }), ...step(0, OPEN + T.pat, 0),
  ...step(1, OPEN + T.back, 0, { y: 26, flat: 34 }), ...step(0, OPEN + T.back, 0),
];
const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** Honey is slow: it creeps, almost stops, then gives a little more. */
const creep = (x: number) => { const u = Math.min(1, Math.max(0, x)); return ease(u * 0.55 + 0.45 * ease(u * 1.3 - 0.15)); };
const lerp = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);

export const honeycomb2: Costume = {
  id: 'honeycomb2', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [0, 4], high: 466 },
  own: (F) => { const tip = held(F), [nose, mouth] = F.inHead(NOSE, MOUTH); const k0 = dipTip(tip.at, DIP); return { barrel: { on: 'chest', at: MIDV }, strand: { on: 'world', at: [k0[0], k0[1], 0] }, blob: { on: 'world', at: [k0[0], k0[1] + 100, 0] }, knob: { on: 'hand0', at: [k0[0], k0[1], 0] }, nose: { on: 'head', at: nose }, mouth: { on: 'head', at: mouth }, stream: { on: 'world', at: [0, -60, 0] }, pool: { on: 'world', at: [0, GROUND, 0] } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([18, 17, 16, 15, 15]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const far = F.far, near = F.near, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#2A1406', { toes: [[0, 15]] }));
    const { a: wr, at } = held(F), grip = gripHand(at, wr, (DIP * Math.PI) / 180, f.skin, 1.06), dip = dipperArt(at, DIP);
    return [
      { name: 'stream', svg: mass([`M-15,-60C-13,-300 -17,-600 -16,-920L16,-920C17,-600 13,-300 15,-60Q0,-46 -15,-60Z`], HONEY, { dx: 4, dy: 0 }) + `<path d="M-8,-90L-8,-900" stroke="${SHINE}" stroke-width="4" stroke-linecap="round" stroke-opacity=".8"/>`, on: 'stream', placed: true, cell: 30, box: [-40, -940, 80, 900], when: { by: 'pour', is: 1 } },
      { name: 'under', svg: `<rect x="-400" y="${GROUND + 6}" width="800" height="800" fill="${PAPER}"/>`, box: [-400, GROUND + 6, 800, 800], on: 'world', cell: 200, placed: true, when: { by: 'born', is: 0 } },
      ...k.floor({ rx: 70, tint: '#5A3A14' }).map((a) => ({ ...a, when: { by: 'born', is: 1 } })),
      { name: 'pool', svg: mass([`M-96,${GROUND + 4}Q-92,${GROUND - 14} -40,${GROUND - 18}Q0,${GROUND - 26} 40,${GROUND - 18}Q92,${GROUND - 14} 96,${GROUND + 4}Q0,${GROUND + 16} -96,${GROUND + 4}Z`], HONEY, { dx: 0, dy: -4 }) + `<path d="M-50,${GROUND - 12}Q-20,${GROUND - 20} 14,${GROUND - 17}" stroke="${SHINE}" stroke-width="4" stroke-linecap="round" fill="none"/>`, on: 'pool', placed: true, cell: 20, box: [-120, GROUND - 40, 240, 70], when: { by: 'pool', is: 1 } },
      { name: 'legFar', svg: mass([D[far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'barrel', svg: barrelArt(), on: 'barrel', placed: true, cell: 8, box: [-200, -240, 400, 480], morph: [k.breath(0.02), sag] },
      HEAD,
      { name: 'palm', svg: grip.back, on: 'hand0', cell: 40, placed: true }, { name: 'dipper', svg: dip, on: 'hand0', cell: 12, placed: true }, { name: 'grip', svg: grip.front, on: 'hand0', cell: 40, placed: true }, k.arm(0, [22.5, 20.5, 17], { c: '#B06A16', sh: '#B06A16', op: 1, hi: '#B06A16' }, { name: 'armCast0' }), k.arm(0, [19, 17, 14], SLEEVE), woolCuff(k, 0, CUFF, { open: openTo(k, 0), points: 6, tip: 5 }),
      ...k.hand(1), k.arm(1, [22.5, 20.5, 17], { c: '#B06A16', sh: '#B06A16', op: 1, hi: '#B06A16' }, { name: 'armCast' }), k.arm(1, [19, 17, 14], SLEEVE), woolCuff(k, 1, CUFF, { open: openTo(k, 1), points: 6, tip: 5 }),
      // (his shirt across the bottom of the opening: both sleeves grow out of it, no line between)
      { name: 'shirt', svg: `<g transform="translate(0 ${DROP}) translate(-8 0) scale(1.2 1) translate(8 0)"><path d="M-58,62C-66,50 -54,38 -34,38Q-10,46 8,43Q32,40 44,56C48,64 46,70 42,71Q0,92 -58,62Z" fill="#FFF2D8"/><path d="M-44,50Q-22,44 -4,50Q14,47 32,54L34,64Q12,58 -6,60Q-24,55 -46,58Z" fill="#E2B98A" fill-opacity=".6"/><ellipse cx="-50" cy="52" rx="13" ry="11" fill="#FFF2D8"/><ellipse cx="36" cy="56" rx="12" ry="10" fill="#FFF2D8"/><path d="M-62,56Q-54,64 -42,61" fill="none" stroke="#C9925A" stroke-width="2" stroke-linecap="round"/><path d="M26,61Q36,67 46,61" fill="none" stroke="#C9925A" stroke-width="2" stroke-linecap="round"/><path d="M-26,40Q-8,46 8,43Q30,40 40,52" fill="none" stroke="#9A5410" stroke-width="1.5" stroke-linecap="round"/><path d="M-24,45Q-9,57 9,48" fill="none" stroke="#9A5410" stroke-width="1.6" stroke-linecap="round"/><path d="M-20,47Q-9,54 5,49" fill="none" stroke="#E2B98A" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"/></g>`, on: 'barrel', placed: true, cell: 8, box: [-200, -240, 400, 480] },
      // (his free hand and cuff again over the shirt, so a hand that comes down in front of him is never lost behind it)
      ...k.hand(1).map((p: any) => ({ ...p, name: p.name + 'Top' })), ...([woolCuff(k, 1, CUFF, { open: openTo(k, 1), points: 6, tip: 5 })] as any[]).flat().map((p: any) => ({ ...p, name: (p.name ?? 'cuff') + 'Top' })),
      { name: 'poolFront', svg: `<rect x="-260" y="${GROUND + 6}" width="520" height="400" fill="${PAPER}"/>` + mass([`M-150,${GROUND + 8}Q-146,${GROUND - 12} -90,${GROUND - 19}Q0,${GROUND - 28} 90,${GROUND - 19}Q146,${GROUND - 12} 150,${GROUND + 8}Z`], HONEY, { dx: 0, dy: -5 }) + `<path d="M-84,${GROUND - 13}Q-30,${GROUND - 22} 30,${GROUND - 19}" stroke="${SHINE}" stroke-width="5" stroke-linecap="round" fill="none"/>`, on: 'pool', placed: true, cell: 20, box: [-270, GROUND - 50, 540, 460], when: { by: 'pool', is: 1, and: { by: 'born', is: 0 } } },
      { name: 'strand', svg: strandArt(F), on: 'strand', placed: true, cell: 6, box: [F.own.strand.at[0] - 20, F.own.strand.at[1] - 10, 40, 120], when: { by: 'strandOn', is: 1 } },
      { name: 'tongueUp', svg: ((m) => `<path d="M${m[0] - 7},${m[1] + 2}Q${m[0] - 9},${m[1] - 9} ${m[0] - 3},${m[1] - 14}Q${m[0] + 3},${m[1] - 16} ${m[0] + 4},${m[1] - 9}Q${m[0] + 4},${m[1] - 2} ${m[0]},${m[1] + 2}Z" fill="#E0566A" stroke="#9A2A3A" stroke-width="1.6"/><path d="M${m[0] - 2},${m[1] - 3}L${m[0] - 2},${m[1] - 10}" stroke="#9A2A3A" stroke-width="1.2" stroke-linecap="round"/>`)(F.own.mouth.at), on: 'mouth', placed: true, cell: 6, box: [F.own.mouth.at[0] - 14, F.own.mouth.at[1] - 20, 24, 26], when: { by: 'tongue', is: 2 } },
      { name: 'blob', svg: blobArt(F), on: 'blob', placed: true, cell: 6, box: [F.own.blob.at[0] - 20, F.own.blob.at[1] - 20, 40, 40], when: { by: 'blobOn', is: 1 } },
    ];
  },
  head(f, v) {
    // (honey poured over his crown: a glossy cap running down the hood in four fat drips; on top the last of the pour,
    // a curl of honey still standing up)
    const ZC: [number, number] = [0, 62], ZK = 1.35, back = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) / ZK, ZC[1] + (y - ZC[1]) / ZK];
    const g = (svg: string) => `<g transform="translate(${ZC[0] * (1 - ZK)} ${ZC[1] * (1 - ZK)}) scale(${ZK})">${svg}</g>`, bd = bareDeep(v);
    const dz = (x: number, y: number) => { const [u, w] = back(x, y); return bd(u, w) * ZK; };
    const act = acting(mouthAt(v.deg)).map((m) => ({ by: m.by, d: (p: V3, x: number, y: number): V3 => { const [u, w] = back(x, y), q = m.d(p, u, w); return [q[0] * ZK, q[1] * ZK, q[2] * ZK]; } }));
    const face = { name: 'face', svg: (q: never) => g(bareFace(f, v, q)), deep: dz, on: 'head', cell: 9, morph: act };
    // (honey poured over his hair: a glossy cap with three fat drips running down, one over his brow)
    const cap = `M-40,-16C-38,-36 -18,-46 4,-46C28,-46 44,-34 46,-14C46,-4 42,4 38,6C36,18 30,24 26,14C24,6 20,0 14,0C10,0 8,6 6,24C5,34 -4,34 -5,24C-6,10 -8,2 -14,2C-20,2 -22,8 -24,14C-26,22 -34,22 -34,12C-34,4 -40,0 -40,-16Z`;
    const r0 = (STANCE.deg * Math.PI) / 180, r1 = (v.deg * Math.PI) / 180, capX = -44 * (Math.sin(r1) - Math.sin(r0)), capW = 1.04 * Math.max(0.7, Math.cos(r1) / Math.cos(r0));
    const honeyCap = { name: 'capHoney', svg: g(`<g transform="translate(${capX.toFixed(1)} -50) scale(${capW.toFixed(3)} 0.82)">` + mass([cap], HONEYI, { dx: 3, dy: 4 }) + `<path d="M-24,-30Q-6,-40 16,-38" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" fill="none"/>` + glowDrop(0, 30, 5.5) + glowDrop(30, 20, 4.6) + `</g>`), on: 'head', deep: (x: number, y: number) => dz(x, y) + 6, cell: 10 };
    // (his tongue, poked out of the corner of his mouth: he is concentrating on the drop)
    const tg = v.at([19, 37, 66]), tongue = g(`<path d="M${tg[0] - 3},${tg[1] - 2}Q${tg[0] + 6},${tg[1] - 4} ${tg[0] + 8},${tg[1] + 3}Q${tg[0] + 7},${tg[1] + 9} ${tg[0] + 1},${tg[1] + 7}Q${tg[0] - 3},${tg[1] + 4} ${tg[0] - 3},${tg[1] - 2}Z" fill="#E0566A" stroke="#9A2A3A" stroke-width="1.6"/>`);
    void HOOD; void headShade;
        // (lighter locks in his curls, each view its own, and the hair's edge over the ear closed)
    const lk = (x: number, y: number, r: number, k: number) => `<path d="M${x},${y}q${r * k},${-r * 0.9} ${r * 1.8 * k},${-r * 0.2}q${-r * 0.5 * k},${r * 0.2} ${-r * 0.7 * k},${r * 0.9}" fill="none" stroke="#6A4A38" stroke-width="2.6" stroke-linecap="round"/>`;
    const sx = capX, locks = { name: 'locks', svg: g(`<g transform="translate(${sx.toFixed(1)} 0)">` + `<path d="M34,-16Q50,-24 62,-10Q60,2 46,0Q36,-2 34,-16Z" fill="#3B2A22"/><circle cx="51" cy="-32" r="5" fill="#3B2A22"/></g>`), on: 'head', deep: (x: number, y: number) => dz(x, y) + 3, cell: 12 };
    return [face, locks, honeyCap, { name: 'tongue', svg: tongue, on: 'head', deep: () => 320, cell: 16, when: { by: 'tongue', is: 1 } }] as any;
  },
  play: {
    open: OPEN, loop: LOOP, base: { y1: -26, heel1: 34 }, beats, lag: { hp: 0.04, hr: 0.03, b0: 0.04 },
    faces: {
      fall: { xp: 'wow', gaze: [0, -0.6], act: { mouth: 'oh' } }, set: { xp: 'happy', gaze: [0.2, -0.3] }, happy: { xp: 'happy', gaze: [-0.5, -0.6] },
      want: { xp: 'excited', gaze: [-0.1, -0.9], act: { mouth: 'oh' } }, wait: { xp: 'excited', gaze: [0, -0.5], act: { mouth: 'cheer' } },
      oops: { xp: 'wow', gaze: [0, 0], act: { mouth: 'gasp' } }, cross: { xp: 'happy', gaze: [0.05, 0.95], act: { mouth: 'part', brow: [[12, 8, 0.9], [12, 8, 0.9]] } }, shake: { xp: 'happy', gaze: [0.05, 0.95], act: { mouth: 'puff', brow: [[10, 10, 0.9], [10, 10, 0.9]] } },
      slide: { xp: 'excited', gaze: [0, 0.5], act: { mouth: 'oh' } }, sly: { xp: 'think', gaze: [-0.75, -0.7], act: { mouth: 'side', low: [0.45, 0.45] } }, bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile' } },
    },
    mood: [[0, 'fall'], [0.75, 'set'], [1.9, 'happy'], [2.15, 'sly'], [OPEN + T.lift + 0.14, 'want'], [OPEN + T.form + 1.21, 'wait'], [OPEN + T.snap + 0.04, 'oops'], [OPEN + T.look + 0.01, 'cross'], [OPEN + T.shake + 0.01, 'shake'], [OPEN + T.slide + 0.01, 'slide'], [OPEN + T.gulp + 0.04, 'bliss'], [OPEN + T.back + 0.2, 'sly']],
    hands: [[[0, 'fist']], [[0, 'half'], [OPEN + T.snap, 'open'], [OPEN + T.look + 0.1, 'point'], [OPEN + T.shake, 'fist'], [OPEN + T.slide, 'half'], [OPEN + T.gulp + 0.2, 'on'], [OPEN + T.back, 'flat']]],
    own(q: Now) {
      const { t, p, P, F } = q, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const Lb = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, jig = (from: number, k: number) => (t > OPEN && Lb > from && Lb < from + 1.8 ? k * Math.sin((Lb - from) * 21) * Math.exp(-(Lb - from) * 2.6) : 0);
      const wob = (((q.C.roll ?? 0) * 0.55 + jig(T.snap + 0.1, 5) + jig(T.shake + 0.16, 5) + jig(T.shake2 + 0.16, 5)) * Math.PI) / 180, wc = Math.cos(wob), ws = Math.sin(wob);
      P.barrel = mat([wc, -ws, 0, ws, wc, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, F.own.barrel.at) as V3);
      // (the pour and the pool it lands in)
      p.pour = t < 1.05 ? 1 : 0; p.pool = t > 0.12 && t < 2.3 ? 1 : 0; p.born = t > 1.3 ? 1 : 0;
      // (the stream falls from the top to the floor, then its tail lets go and falls after it)
      const fall = Math.max(0, t - 0.85) * 1400; P.stream = mat(I, [0, GROUND + 60 + fall, 0] as V3);
      const grow = ease(t / 0.9), shrink = ease((t - 1.2) / 1.0), ps = Math.max(0.05, 0.2 + 1.2 * grow - 0.5 * shrink - 0.85 * ease((t - 1.9) / 0.4));
      P.pool = mat([ps, 0, 0, 0, Math.max(0.05, ps * (1 + 1.6 * grow * (1 - ease((t - 0.95) / 0.3)))), 0, 0, 0, 1], [0, GROUND, 0] as V3);
      // (the drop: where it is, how long its thread)
      const tip = place(P.hand0, F.rests.hand0, F.own.knob.at), nose = place(P.head, F.rests.head, F.own.nose.at), mouth = place(P.head, F.rests.head, F.own.mouth.at);
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, rest = [tip[0], tip[1] + 15];
      let blob = rest, thread = true, squash = 1;
      if (t < OPEN) blob = rest;
      else if (L < T.form) blob = rest;
      else if (L < T.reach) { const near = lerp(mouth, [mouth[0], mouth[1] - 14], 1); blob = lerp(rest, lerp(near, [near[0] + (tip[0] - near[0]) * 0.0, near[1]], 0), creep((L - T.form) / (T.reach - T.form))); }
      else if (L < T.snap) { const near = [mouth[0], mouth[1] - 14]; blob = lerp(near, [mouth[0], mouth[1] - 8], ease((L - T.reach) / (T.snap - T.reach))); squash = 1 + 0.25 * ease((L - T.reach) / 0.4); }
      else if (L < T.snap + 0.14) { const u = (L - T.snap) / 0.14, a = lerp([mouth[0], mouth[1] - 8], nose, u); blob = [a[0], a[1] - 18 * Math.sin(Math.PI * u)]; thread = false; squash = 1.25 - 0.55 * u; }
      else if (L < T.slide) { blob = nose; thread = false; squash = 0.7 + 0.15 * ease((L - T.snap - 0.14) / 0.3) + 0.08 * Math.sin((L - T.shake) * 18) * (L > T.shake && L < T.shake2 + 0.5 ? 1 : 0); }
      else if (L < T.gulp) { blob = lerp(nose, mouth, creep((L - T.slide) / (T.gulp - T.slide))); thread = false; squash = 0.85 + 0.05 * ease((L - T.slide) / 0.3); }
      else if (L < T.gulp + 0.12) { blob = mouth; thread = false; squash = 0.9 * (1 - (L - T.gulp) / 0.12); }
      else { blob = rest; thread = false; squash = 0; }
      // (after the gulp a new drop forms on the dipper, ready for the next round)
      if (t >= OPEN && L > T.back) { blob = rest; thread = true; squash = ease((L - T.back) / 0.6); }
      p.blobOn = squash > 0.3 ? 1 : 0; p.tongue = t >= OPEN && L > T.back + 0.2 ? 1 : t >= OPEN && ((L > T.slide + 0.1 && L < T.slide + 0.26) || (L > T.slide + 0.38 && L < T.slide + 0.56)) ? 2 : 0;
      // (when the cell stops dead, its two long side drips run on, stretch and spring back)
      const bounce = (s0: number) => { const u = L - s0; return t < OPEN || u < 0 || u > 0.7 ? 0 : u < 0.12 ? ease(u / 0.12) : Math.exp(-(u - 0.12) * 7) * Math.cos((u - 0.12) * 13); };
      p.sag = bounce(T.snap + 0.1) + bounce(T.shake + 0.17) + bounce(T.shake2 + 0.17);
      const dx = blob[0] - tip[0], dy = blob[1] - tip[1], d = Math.max(1, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
      const sx = Math.min(1, Math.max(0.35, Math.sqrt(28 / d))) * (L > T.reach && L < T.snap ? 1 - 0.45 * ease((L - T.reach) / (T.snap - T.reach)) : 1);
      const sy = Math.max(0.01, d - 6) / 100;
      p.strandOn = thread && d > 30 && squash > 0.6 ? 1 : 0;
      P.strand = mat([uy * sx, ux * sy, 0, -ux * sx, uy * sy, 0, 0, 0, 1], [tip[0], tip[1], 0] as V3);
      const bs = Math.max(0.05, squash), flat = blob === nose ? 0.75 : 1;
      P.blob = mat([bs / flat, 0, 0, 0, bs * flat, 0, 0, 0, 1], [blob[0], blob[1] - 100 * 0 , 0] as V3);
    },
  },
};
void View; void oval; void poly; void lerp;
