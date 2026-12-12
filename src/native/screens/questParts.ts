// The quest pieces shared by Goals and the weekly rival (Duolingo's quest card): the kind's picture on a chunky tile of its
// colour, and the thick bar with the count written inside it.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, mix, tx, type Look } from './base';
import { locale } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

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
/** A chunky quest bar (`.goal-bar`, Duolingo-thick): the count written inside it, white once the fill is under it, the
 *  card's text colour while it straddles the fill's end (clear on both the fill and the track). */
export const qBar = (L: Look, p: number, c: string, track: string, label: string, key = ''): N =>
  row({ h: 18, r: 9, bg: track, clip: true, al: 's' },
    p > 0 ? colN({ h: 18, r: 9, bg: c, pw: Math.max(0.06, Math.min(1, p)), ...(key ? { k: `fill:${key}`, anim: 'fill' as const } : {}) }, colN({ abs: [3, 7, null, 7], h: 4, r: 2, bg: '#59ffffff' })) : null,
    row({ abs: [0, 0, 0, 0], jc: 'c', al: 'c' }, tx(label, 13, p >= 0.62 ? '#ffffffff' : p < 0.38 ? L.muted : L.dark ? '#ffffffff' : L.text, { wt: 900 })));
/** Duolingo's quest bar: the reward sits on the bar's end and overlaps it; with no reward the bar keeps the same length. */
export const barEnd = (bar: N, end: N | null, cs = 40): N =>
  colN({ h: cs, jc: 'c', p: [0, Math.round(cs * 0.6), 0, 0] }, bar, end ? colN({ abs: [null, 0, null, null], w: cs, h: cs, al: 'c', jc: 'c' }, end) : null);
/** A quest bar's track: neutral grey (Duolingo's), so every goal's colour stands out on it in day and night. */
export const track = (L: Look) => (L.dark ? '#ff37464f' : '#ffe5e5e5');
/** Time left the quiet Duolingo way: one rounded unit ("4 hours", "3 days", "12 minutes") in the reader's language. */
export function roughLeft(ms: number): string {
  const m = Math.max(1, Math.ceil(ms / 60_000));
  const [n, unit] = m >= 1440 ? [Math.floor(m / 1440), 'day'] : m >= 60 ? [Math.floor(m / 60), 'hour'] : [m, 'minute'];
  try { return new Intl.NumberFormat(locale(), { style: 'unit', unit, unitDisplay: 'long' }).format(n); } catch { return `${n} ${unit}`; }
}
