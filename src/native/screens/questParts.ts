// The quest pieces shared by Goals and the weekly rival (Duolingo's quest card): the kind's picture on a chunky tile of its
// colour, and the thick bar with the count written inside it.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, mix, tx, type Look } from './base';

// Each goal kind's colour (me.css `.goal.k-*`): its row, bar and button are tinted from it.
export const GC: Record<string, string> = { pages: '#ff12a594', surahs: '#ff12a594', listen: '#ff2f7fd6', memorise: '#ff4caf2a', lessons: '#ff4caf2a',
  dhikr: '#ffff6b4a', adhkar: '#ff6c5ce7', reels: '#ffe8590c', custom: '#fff59f00', duas: '#ffd98a00', nights: '#ff4c5fd5' };
/** Each goal's own picture on its quest card. */
export const GI: Record<string, string> = { pages: 'book', surahs: 'book', listen: 'listen', memorise: 'sprout', lessons: 'sprout', dhikr: 'beads', adhkar: 'sun',
  reels: 'film', custom: 'star', duas: 'lamp', nights: 'crescent' };
/** A quest's badge: its picture in white on a chunky tile of its colour (a darker edge under it). */
export async function questIcon(kind: string, gc: string, done: boolean): Promise<N> {
  const k = await iconArt(done ? 'check' : GI[kind] ?? 'target', 24, '#ffffffff');
  return colN({ w: 46, h: 46, r: 14, al: 'c', jc: 'c', bg: gc, g: { a: 180, s: [[0, mix(gc, '#ffffffff', 0.18)], [1, gc]] }, edge: [4, mix(gc, '#ff000000', 0.7)] }, img(k, 24));
}
/** A chunky quest bar (`.goal-bar`, Duolingo-thick): the count written inside it. */
export const qBar = (L: Look, p: number, c: string, track: string, label: string, key = ''): N =>
  row({ h: 18, r: 9, bg: track, clip: true, al: 's' },
    p > 0 ? colN({ h: 18, r: 9, bg: c, pw: Math.max(0.06, Math.min(1, p)), ...(key ? { k: `fill:${key}`, anim: 'fill' as const } : {}) }, colN({ abs: [3, 7, null, 7], h: 4, r: 2, bg: '#59ffffff' })) : null,
    row({ abs: [0, 0, 0, 0], jc: 'c', al: 'c' }, tx(label, 12, p >= 0.5 ? '#ffffffff' : L.muted, { wt: 900 })));
