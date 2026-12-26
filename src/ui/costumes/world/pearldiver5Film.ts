// The pearl diver's film in the bold look (docs/costume-body.md, "The bold look"), as a phone plays it: his bones and his face come
// out of a small file (rig/track.ts), and here is what is seen of him at every moment, drawn by pearldiver5Art.ts.
import { Cel, hull } from '../../rig/cel';
import type { Figure } from '../../rig/celplay';
import { Track } from '../../rig/track';
import type { Bones, P3 } from '../kit/celBody';
import type { Face } from '../kit/celHead';
import { ballShade, clouds, drops, flatOn, floorShade, hung } from '../kit/celScene';
import { drawDiver, drawPearl, INK } from './pearldiver5Art';

const D = Math.PI / 180, R = 84, DUST: [string, number] = ['#CDB48C', 1.3];
export class Diver {
  private order: Record<string, string[]> = {};
  /** Which arms are seen before his chest, and what of them before his head: by how near they are, with some give so nothing flickers. */
  private near = { front: [true, true] as [boolean, boolean], over: [0, 0] as [number, number] };
  private depth(P: Bones) {
    const z = (b: string, y = 0) => P[b][11] + P[b][7] * y, n = this.near;
    for (const i of [0, 1] as const) { const arm = (z(`ua${i}`) + z(`fa${i}`) + z(`pa${i}`)) / 3 - P.ribs[11], hand = z(`pa${i}`, 9) - P.head[11]; n.front[i] = arm > (n.front[i] ? -7 : 0); n.over[i] = hand > (n.over[i] ? 6 : 14) ? 1 : 0; }
    return n;
  }
  /** One moment: `o` is where the track is. */
  draw(o: Pick<Track, 'P' | 'more'>): Cel {
    const P = o.P as Bones, H = P.head, B = P.pearlB, W = P.swirlB, face = o.more as unknown as Face, m = new Cel(), on = (b: string, y = 0, z = 0): P3 => { const M = P[b]; return [M[9] + M[1] * y + M[2] * z, M[10] + M[4] * y + M[5] * z, M[11] + M[7] * y + M[8] * z]; }, mid: P3 = [B[9], B[10], 0];
    m.group('behind'); floorShade(m, 'under', P); m.add('underPearl', hull(28, [flatOn(B[9], R * 0.78)]), m.groups[0].shapes[0].style);
    drawPearl(m, B[9], B[10], Math.atan2(W[3], W[0]) / D);
    for (const i of [0, 1] as const) ballShade(m, `touch${i}`, mid, R, [{ p: on(`pa${i}`, 9), off: 6, size: 17 }]);
    ballShade(m, 'step', mid, R, [0, 1].map((i) => ({ p: on(`ft${i}`, 8, 6), off: 2, size: 20 })));
    ballShade(m, 'lies', mid, R, [{ p: on('ribs'), off: 25, size: 40 }, { p: on('hips'), off: 22, size: 34 }, { p: on('head', -30), off: 38, size: 36 }]);
    m.group('behind', DUST); clouds(m, 'dust', P, 0, 5);
    drawDiver(m, { P, head: { x: H[9], y: H[10], yaw: o.more.yaw, roll: Math.atan2(H[3], H[0]) / D, nod: o.more.nod }, face, ...this.depth(P), ends: ROPES.map((e) => hung(P, e, 7.5)) }, this.order);
    m.group('front', DUST); clouds(m, 'dust', P, 5, 7);
    m.group('front', [INK, 2.2]); drops(m, P); return m;
  }
}
const ROPES = [['end00', 'end01'], ['end10', 'end11', 'end12']];
/** The film out of its small file, ready to be played (rig/celplay.ts). The camera steps back as he falls, so all of him lying down is in the picture. */
export const diverFilm = (file: ArrayBuffer): Figure => { const film = new Track(file), him = new Diver(); return { long: film.long, at: (t) => him.draw(film.at(t)), zoom: (t) => film.at(t).more.zoom, about: [-60, 240] }; };
