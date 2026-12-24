// The empty, offline and error state, the same everywhere (Duolingo checklist, 2026-12-24): the user's own character
// (the phone draws it) on a soft disc, one line in our voice, and at most one thing to do. Never a bare grey line.
import { colN, type N } from '../nativeUi';
import { alpha, chip, iconArt, img, tx, type Look, type Taps } from './base';
import { myFigureCode } from '../../ui/actor';

export async function emptyNote(tp: Taps, L: Look, o: { k: string; line: string; sub?: string; act?: { label: string; tap: string }; icon?: string }): Promise<N> {
  const code = myFigureCode();
  const disc = colN({ w: 132, h: 132, r: 66, self: 'c', bg: alpha(L.accent, L.dark ? 0.12 : 0.1), al: 'c', jc: 'e' },
    code ? tp.actor(`${o.k}-fig`, code, 92, 120) : colN({ w: 132, h: 132, al: 'c', jc: 'c' }, img(await iconArt(o.icon ?? 'bell', 52, L.accent), 52)));
  return colN({ k: o.k, al: 'c', gap: 8, p: [24, 24, 24, 24] },
    disc,
    tx(o.line, 17, L.text, { wt: 800, ta: 'c', lh: 24 }),
    o.sub ? tx(o.sub, 14, L.muted, { wt: 500, ta: 'c', lh: 20 }) : null,
    o.act ? colN({ p: [6, 0, 0, 0], self: 'c' }, chip(L, o.act.label, o.act.tap)) : null);
}
