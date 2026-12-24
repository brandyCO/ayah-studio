// Where a worn piece shows on the character (a viewBox inside the figure's 200 x 262 box): a held thing at the hands,
// a headpiece or glasses on the head, a small extra where it hangs. Shared by the shop and the wardrobe.
import type { Fig } from './figure';

const HELD: Record<number, number[]> = {
  1: [119, 181, 156, 238], 2: [56, 167, 142, 216], 3: [58, 200, 140, 248], 4: [70, 150, 130, 190], 5: [131, 173, 202, 244],
  6: [122, 161, 212, 251], 7: [60, 162, 140, 244], 8: [141, 51, 183, 132], 9: [124, 162, 209, 251], 10: [34, 158, 141, 235],
  11: [58, 167, 140, 208], 12: [79, 132, 119, 231], 13: [48, 143, 169, 215], 14: [55, 165, 170, 221], 15: [68, 149, 128, 240],
  16: [65, 156, 134, 217], 17: [121, 99, 163, 200], 18: [118, 160, 212, 262], 19: [49, 122, 151, 220],
};
/** The small worn extras' close-ups (watch, pouch, pearls, brooch, medallion, jasmine); the big ones show whole. */
const ACC_ZOOM: Record<number, number[]> = { 1: [10, 162, 70], 3: [46, 114, 72], 5: [60, 112, 80], 6: [44, 120, 72], 9: [60, 128, 72], 10: [72, 120, 72] };
/** A part shown where it is worn (`zoom` false: the tile; true: the card's round close-up): a headpiece or glasses
 *  on the head, a held thing at the hands, a small extra where it hangs; clothes show on the whole character. */
export function pieceView(f: Fig, slot: string, zoom: boolean): string | undefined {
  const kid = f.body >= 2;
  const box = (x: number, y: number, s: number) => `${Math.round(x)} ${Math.round(y)} ${Math.round(s)} ${Math.round(s)}`;
  if (slot === 'hold') {
    const b = HELD[f.hold];
    if (!b) return undefined;
    const s = Math.max(b[2] - b[0], b[3] - b[1], 64) + (zoom ? 18 : 44);
    return box((b[0] + b[2]) / 2 - s / 2, (b[1] + b[3]) / 2 + (kid ? 14 : 0) - s / 2, s);
  }
  const dy = kid ? 22 : 0;
  if (slot === 'head' || slot === 'wrap') return zoom ? undefined : box(30, 6 + dy, 140);
  if (slot === 'glasses') return zoom ? box(60, 58 + dy, 80) : box(55, 50 + dy, 90);
  if (slot === 'acc' && zoom && ACC_ZOOM[f.acc]) { const [x, y, s] = ACC_ZOOM[f.acc]; return box(x, y + dy, s); }
  return undefined;
}
