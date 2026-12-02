// The Listen player's ⋯ and Play a juz sheets on the phone's own sheets (docs/native.md), from the player's state:
// repeat (off / ayah / surah / juz), the juz note, then its actions; a grid of the 30 juz, the one recited marked.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { chip, tx } from './base';
import { haptic } from '../../ui/dom';
import { t } from '../../i18n';

export interface MoreModel {
  title: string; repeat: string; note: string | null; setRepeat: (r: string) => void;
  actions: { label: string; run: () => void }[];
}

export function moreSheet(m: MoreModel) {
  return nativeSheet((tp, L, close) => colN({ gap: 10 },
    tx(m.title, 20, L.text, { wt: 900, ln: 1 }),
    tx(t('pl.repeat'), 13, L.muted, { wt: 800 }),
    row({ gap: 6, wrap: true, jc: 's' }, ...(['off', 'ayah', 'surah', 'juz'] as const).map((r) =>
      chip(L, t(`pl.rep.${r}`), tp.on(() => { haptic(6); m.setRepeat(r); close(); }), m.repeat === r, { k: r }))),
    m.note ? tx(m.note, 13, L.muted, { lh: 18 }) : null,
    colN({ gap: 8, p: [4, 0, 0, 0] }, ...m.actions.map((a, i) =>
      row({ k: `a${i}`, p: [14, 14, 14, 14], r: 14, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { haptic(6); close(); a.run(); }), label: a.label },
        tx(a.label, 15, L.text, { wt: 800 }))))));
}

export function juzSheet(now: number, play: (j: number) => void) {
  return nativeSheet((tp, L, close) => {
    const rows: N[] = [];
    for (let i = 0; i < 30; i += 6) rows.push(row({ k: `r${i}`, gap: 8 }, ...Array.from({ length: 6 }, (_, k) => {
      const j = i + k + 1, on = j === now;
      return row({ k: `j${j}`, grow: 1, minH: 46, r: 12, jc: 'c', al: 'c', bg: on ? L.accent : L.soft, bd: [1.5, on ? L.accent : L.line], tap: tp.on(() => { haptic(6); close(); play(j); }), label: String(j) },
        tx(String(j), 16, on ? L.ink : L.text, { wt: 900 }));
    })));
    return colN({ gap: 10 }, tx(t('pl.playJuz'), 20, L.text, { wt: 900 }), tx(t('pl.juzHelp'), 13, L.muted, { lh: 18 }), ...rows);
  });
}
