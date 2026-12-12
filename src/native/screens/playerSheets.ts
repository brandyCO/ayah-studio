// The Listen player's ⋯ and Play a juz sheets on the phone's own sheets (docs/native.md), from the player's state:
// repeat (off / ayah / surah / juz), the juz note, then its actions; a grid of the 30 juz, the one recited marked.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SHEET, cssB, cssChip, cssMenuItem, cssNote, cssSheetTitle, cssT, iconArt } from './base';
import { cssText } from '../tokens';
import { haptic } from '../../ui/dom';
import { t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

export interface MoreModel {
  title: string; repeat: string; note: string | null; setRepeat: (r: string) => void;
  actions: { label: string; icon?: string; run: () => void }[];
}

export function moreSheet(m: MoreModel) {
  // As the web's ⋯ sheet: head, p.pl-sec, .chips.pl-repeat, the note, a .menu of .menu-item rows with their icons
  return nativeSheet(async (tp, L, close) => {
    const ics = await Promise.all(m.actions.map((a) => (a.icon ? iconArt(a.icon, 20, cssText('mi-ic', [...SHEET, 'menu', 'menu-item']).c ?? L.accent) : Promise.resolve(''))));
    const RW = [...SHEET, 'chips pl-repeat'];
    return colN({ gap: 0 },
      cssSheetTitle(m.title),
      cssT(t('pl.repeat'), '<p> pl-sec', SHEET, { p: [12, 0, 6, 0] }),
      row({ ...cssB('chips pl-repeat', SHEET), wrap: true, jc: 's' }, ...(['off', 'ayah', 'surah', 'juz'] as const).map((r) =>
        cssChip(t(`pl.rep.${r}`), tp.on(() => { haptic(6); m.setRepeat(r); close(); }), m.repeat === r, RW, { k: r }))),
      m.note ? cssNote(m.note) : null,
      colN({ ...cssB('menu', SHEET), p: [8, 0, 0, 0] }, ...m.actions.map((a, i) =>
        cssMenuItem(a.label, tp.on(() => { haptic(6); close(); afterBack(a.run); }), { icon: ics[i] || undefined, k: `a${i}` }))));
  });
}

/** Run once the sheet's own history entry is gone: its close goes back a step, and a sheet opened before that
 *  (Play a juz from the ⋯ sheet) would take that back for its own and close at once. */
function afterBack(fn: () => void) {
  let done = false;
  const go = () => { if (done) return; done = true; removeEventListener('popstate', go); window.setTimeout(fn, 0); };
  addEventListener('popstate', go);
  window.setTimeout(go, 400);
}

export function juzSheet(now: number, play: (j: number) => void) {
  // .pl-juz: a grid of 6 .chip buttons a row
  return nativeSheet((tp, _L, close) => {
    const J = [...SHEET, 'pl-juz'], g = cssB('pl-juz', SHEET).gap ?? 8, rows: N[] = [];
    for (let i = 0; i < 30; i += 6) rows.push(row({ k: `r${i}`, gap: g }, ...Array.from({ length: 6 }, (_, k) => {
      const j = i + k + 1;
      return cssChip(String(j), tp.on(() => { haptic(6); close(); play(j); }), j === now, J, { k: `j${j}`, grow: 1, fit: false });
    })));
    return colN({ gap: 0 }, cssSheetTitle(t('pl.playJuz')), cssNote(t('pl.juzHelp')), colN({ gap: g, p: [12, 0, 12, 0] }, ...rows));
  });
}
