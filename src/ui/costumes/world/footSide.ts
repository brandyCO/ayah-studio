// A lower leg drawn as one piece, seen from the side: the trouser hem as a short tube with folds and a dark opening, the calf
// coming out of it, the ankle, and a foot (bare or in a sandal) with toe, ball and heel. The heel can be lifted while the toes
// stay on the floor. Used where the rig's own shin and foot break (deep bends, lifted heels): the world outfits' men.
import { fill, line, mass, poly, soften, type P2, type Tone } from '../../costume3d';
import type { Weights } from '../../rig/mesh';
import type { V3 } from '../../rig/skeleton';
import type { Frame } from '../kit/frame';
import type { Art } from '../kit/build';

export interface SideLeg {
  /** The middle of the hem's lower edge; the ankle; the tip of the toes (on the floor or wherever they rest). */
  hem: P2; ankle: P2; toe: P2;
  /** How far the heel is lifted off the floor line (0: flat). */ lift?: number;
  /** Half the hem's width and its height; the calf's half width just under the hem. */ hw?: number; hh?: number; calf?: number;
  cloth: Tone; skin: Tone; ink: string;
  /** A sandal under the foot: sole and strap tones. */ shoe?: { sole: Tone; strap: Tone };
}
const n = (x: number) => Math.round(x * 100) / 100;
const pathOf = (P: P2[]) => `M${P.map(([x, y]) => `${n(x)},${n(y)}`).join('L')}`;

/** The lower leg, hem to toes, as svg in the coordinates given. */
export function sideLeg(o: SideLeg): string {
  const { hem, ankle, toe, lift = 0, hw = 16, hh = 13, calf = 13, cloth, skin, ink } = o;
  const dir = Math.sign(toe[0] - ankle[0]) || 1, floor = toe[1] + 1;
  // (the calf: out of the hem, fuller at the back, narrowing into the ankle; the back of it on the side away from the toes)
  const top = hem[1] - 2, back = -dir, A = ankle;
  const heel: P2 = [A[0] + back * 8, floor - 4 - lift], ball: P2 = [toe[0] - dir * 10, floor - 1];
  const leg = soften([
    [hem[0] + back * calf, top], [hem[0] + back * (calf + 4), top + (A[1] - top) * 0.3], [A[0] + back * 8.5, A[1] - 3], [A[0] + back * 9, A[1] + 3], heel,
    [heel[0] + dir * 4, heel[1] + 4], [ball[0] - dir * 4, floor], ball, [toe[0], floor - 1], [toe[0] + dir * 2, floor - 4],
    [toe[0] - dir * 2, floor - 8], [ball[0] - dir * 6, floor - 9.5 - lift * 0.15], [A[0] + dir * 8, A[1] + 2], [A[0] + dir * 7.5, A[1] - 6],
    [hem[0] + dir * (calf - 1), top + (A[1] - top) * 0.3], [hem[0] + dir * (calf - 2), top],
  ], 5);
  // (the toes: three small rounds along the tip, the big toe first)
  const toes = [0, 1, 2].map((j) => { const x = toe[0] - dir * (1 + j * 4.2), y = floor - 3.2 + j * 0.3, r = 2.6 - j * 0.4; return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="none" stroke="${skin.sh}" stroke-opacity=".45" stroke-width="1"/>`; }).join('');
  let shoe = '';
  if (o.shoe) {
    const S = o.shoe, sole = soften([[heel[0] - dir * 1, heel[1] + 2], [heel[0] + dir * 3, heel[1] + 6.5], [ball[0], floor + 3], [toe[0] + dir * 3, floor + 2.5], [toe[0] + dir * 3, floor - 0.5], [ball[0], floor - 0.5], [heel[0] + dir * 3, heel[1] + 3.5]], 4);
    const strap = soften([[ball[0] - dir * 9, floor - 9], [ball[0] - dir * 1, floor - 9.5], [ball[0] + dir * 1, floor - 1], [ball[0] - dir * 9, floor - 1]], 3);
    shoe = mass([poly(sole)], S.sole, { dx: 0, dy: -1.5 }) + mass([poly(strap)], S.strap, { dx: 0, dy: -1, over: line(pathOf(strap) + 'Z', ink, 1.2) });
  }
  const skinD = poly(leg);
  const shadeBack = soften([[hem[0] + back * (calf + 4), top], [A[0] + back * 9, A[1]], heel, [heel[0] + dir * 6, heel[1] + 2], [A[0] + back * 1, A[1] - 4], [hem[0] + back * 2, top + 6]], 4);
  const legArt = fill(skinD, skin.c) + `<path d="${pathOf(shadeBack)}Z" fill="${skin.sh}" fill-opacity="${skin.op * 0.45}"/>` + toes
    + `<path d="${skinD}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`
    // (the ankle bone: one short curve)
    + `<path d="M${n(A[0] + dir * 1)},${n(A[1] + 1)}q${n(dir * 3)},2 ${n(dir * 1)},5" fill="none" stroke="${skin.sh}" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>`;
  // (the hem: a short tube, wider than the calf, its lower edge an open ellipse with the dark inside showing at the back)
  const L = hem[0] - hw, R = hem[0] + hw, T = hem[1] - hh;
  const tube = `M${n(L + 1)},${n(T)}Q${n(hem[0])},${n(T - 3)} ${n(R - 1)},${n(T)}L${n(R + 1.5)},${n(hem[1] - 1)}Q${n(hem[0])},${n(hem[1] + 4.5)} ${n(L - 1.5)},${n(hem[1] - 1)}Z`;
  const inside = `M${n(L + 1)},${n(hem[1] - 1.5)}Q${n(hem[0])},${n(hem[1] - 5)} ${n(R - 1)},${n(hem[1] - 1.5)}Q${n(hem[0])},${n(hem[1] + 2.5)} ${n(L + 1)},${n(hem[1] - 1.5)}Z`;
  const folds = [-0.35, 0.3].map((u) => { const x = hem[0] + u * hw * 2; return `<path d="M${n(x)},${n(T + 1)}q${n(u * 3)},${n(hh * 0.45)} ${n(-u * 2)},${n(hh * 0.8)}" fill="none" stroke="${cloth.sh}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`; }).join('');
  const clothArt = mass([tube], cloth, { dx: back * 4, dy: 0 }) + fill(inside, cloth.sh, ' fill-opacity=".85"') + folds + `<path d="M${n(R - 1)},${n(T)}L${n(R + 1.5)},${n(hem[1] - 1)}M${n(L - 1.5)},${n(hem[1] - 1)}L${n(L + 1)},${n(T)}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`;
  // (the front lip of the hem passes in front of the calf)
  const lip = `M${n(L - 1.5)},${n(hem[1] - 1)}Q${n(hem[0])},${n(hem[1] + 4.5)} ${n(R + 1.5)},${n(hem[1] - 1)}L${n(R - 1)},${n(hem[1] - 2.5)}Q${n(hem[0])},${n(hem[1] + 1)} ${n(L + 1)},${n(hem[1] - 2.5)}Z`;
  return shoe + clothArt + legArt + fill(lip, cloth.c) + `<path d="M${n(L - 1.5)},${n(hem[1] - 1)}Q${n(hem[0])},${n(hem[1] + 4.5)} ${n(R + 1.5)},${n(hem[1] - 1)}" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
}


/** The same lower leg as a piece that follows the pose: drawn at the rest pose's knee and ankle, the hem and calf held by
 *  whatever holds the trouser there (`hemOn`), the foot by the foot bone, softly from one into the other at the ankle, so no
 *  gap opens when the knee bends or the heel lifts. `dir`: the way the toes point (-1 left, 1 right; the stance's feet must point the same way, yaw ±90, so the heel lifts about the ball); `at`: how far down from
 *  knee to ankle the hem sits. */
export function legPiece(F: Frame, i: 0 | 1, o: Omit<SideLeg, 'hem' | 'ankle' | 'toe'> & { dir: -1 | 1; at?: number; foot?: number; floor?: number; hem3?: V3 }, hemOn: (p: V3) => Weights): Art {
  const v = F.view, [, k, a] = F.pose.legs[i], K = v.at(k), A = v.at(a), u = o.at ?? 0.55, floor = o.floor ?? 209, L = o.foot ?? 26;
  const H3 = o.hem3 && v.at(o.hem3), hem: P2 = H3 ? [H3[0], H3[1]] : [K[0] + (A[0] - K[0]) * u, K[1] + (A[1] - K[1]) * u], ankle: P2 = [A[0] - o.dir * 2, Math.min(A[1], floor - 9)], toe: P2 = [ankle[0] + o.dir * L, floor - 1];
  const svg = sideLeg({ ...o, hem, ankle, toe });
  const y0 = Math.max(ankle[1] - 12, hem[1] - 2), sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
  const on = (p: V3): Weights => { const t = sm((p[1] - y0) / 16), out: Weights = []; for (const [b, w] of hemOn(p)) out.push([b, w * (1 - t)]); for (const [b, w] of F.foot(i)(p)) out.push([b, w * t]); return out; };
  const xs = [hem[0], ankle[0], toe[0]], x0 = Math.min(...xs) - 28, x1 = Math.max(...xs) + 28;
  return { name: `low${i}`, svg, on, cell: 6, box: [x0, hem[1] - (o.hh ?? 13) - 8, x1 - x0, floor + 8 - (hem[1] - (o.hh ?? 13) - 8)] } as Art;
}
