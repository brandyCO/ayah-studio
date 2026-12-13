// The phone's own sheet for "{reciter} hasn't recorded {surah}" (src/ui/notRecorded.ts has the model and the web's):
// a small note that opens at once, nothing loading behind it: Choose another reciter (with how many recorded this
// surah) and Choose another surah, which turns the sheet into his surahs, the nearest after the one wanted first.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { iconArt, img, mix, tx, type Look, type Taps } from './base';
import { t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import type { NotRecorded } from '../../ui/notRecorded';

const VIOLET = '#ff5b3fbf';

function btn(L: Look, label: string, sub: string | null, tap: string, quiet = false): N {
  const bg = quiet ? L.soft : VIOLET;
  return colN({ p: [13, 14, 13, 14], r: 16, jc: 'c', al: 'c', gap: 2, bg, bd: [1.5, quiet ? L.line : bg], edge: [4, quiet ? L.line : '#ff3d2a8a'], tap, label },
    tx(label, 16, quiet ? L.text : '#ffffffff', { wt: 900, ta: 'c' }),
    sub ? tx(sub, 12, quiet ? L.muted : '#ddffffff', { wt: 700, ta: 'c' }) : null);
}

export async function notRecordedNative(m: NotRecorded) {
  const mic = await iconArt('mic', 28, VIOLET);
  nativeSheet((tp: Taps, L: Look, close) => colN({ gap: 12, al: 's' },
    row({ jc: 'c' }, colN({ w: 60, h: 60, r: 30, al: 'c', jc: 'c', bg: mix(VIOLET, L.card, 0.14), bd: [2, mix(VIOLET, L.card, 0.3)] }, img(mic, 28))),
    tx(t('pl.nr.title', { name: m.reciter, surah: m.name(m.surah) }), 20, L.text, { wt: 900, ta: 'c' }),
    tx(t('pl.nr.note', { name: m.reciter, n: m.have.length, surah: m.name(m.surah) }), 14, L.muted, { wt: 700, ta: 'c' }),
    btn(L, t('pl.nr.reciter'), t('pl.nr.voices', { n: m.voices }), tp.on(() => { close(); m.pickReciter(); })),
    btn(L, t('pl.nr.surah'), null, tp.on(() => { close(); surahs(m); }), true)));
}

function surahs(m: NotRecorded) {
  const order = [...m.have].sort((a, b) => ((a - m.surah + 114) % 114) - ((b - m.surah + 114) % 114));
  nativeSheet((tp: Taps, L: Look, close) => colN({ gap: 2 },
    row({ gap: 8, p: [0, 0, 8, 0] }, tx(t('pl.nr.his', { name: m.reciter }), 20, L.text, { wt: 900, grow: 1, ln: 2 }),
      row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
    ...order.map((n) => row({ gap: 12, p: [10, 4, 10, 4], k: `s${n}`, tap: tp.on(() => { close(); m.playSurah(n); }), label: m.name(n) },
      colN({ w: 34, h: 34, r: 17, al: 'c', jc: 'c', bg: mix(VIOLET, L.card, 0.14) }, tx(String(n), 13, VIOLET, { wt: 900, ln: 1 })),
      tx(m.name(n), 16, L.text, { wt: 800, grow: 1, ln: 1 })))), undefined, true);
}
