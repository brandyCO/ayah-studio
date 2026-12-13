// "{reciter} hasn't recorded {surah}" (owner request 2026-12-07: some reciters recorded only part of the Quran, and
// picking a surah they lack used to load for ever): a small note at once, with the two ways on. The phone shows it on
// its own sheet (src/native/screens/notRecorded.ts); this is the page's version for the web and the PWA.
import { h } from './dom';
import { icon } from './icons';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

export interface NotRecorded {
  reciter: string;
  surah: number;
  /** The surahs this reciter recorded. */
  have: number[];
  /** How many reciters recorded this surah. */
  voices: number;
  /** A surah's name in the interface's script. */
  name(n: number): string;
  playSurah(n: number): void;
  pickReciter(): void;
}

export function notRecordedWeb(m: NotRecorded) {
  const name = m.name;
  const d = h('dialog', { class: 'sheet bottom nr-sheet' });
  const close = () => d.close();
  const note = () => d.replaceChildren(
    h('div', { class: 'nr-badge', 'aria-hidden': 'true' }, icon('mic', 26)),
    h('h2', {}, t('pl.nr.title', { name: m.reciter, surah: name(m.surah) })),
    h('p', { class: 'muted' }, t('pl.nr.note', { name: m.reciter, n: m.have.length, surah: name(m.surah) })),
    h('button', { class: 'nr-btn main', onclick: () => { close(); m.pickReciter(); } },
      h('span', {}, t('pl.nr.reciter')), h('small', {}, t('pl.nr.voices', { n: m.voices }))),
    h('button', { class: 'nr-btn quiet', onclick: () => { list(); } }, t('pl.nr.surah')));
  // His surahs, the nearest after the one wanted first.
  const list = () => {
    const order = [...m.have].sort((a, b) => ((a - m.surah + 114) % 114) - ((b - m.surah + 114) % 114));
    d.classList.add('tall');
    d.replaceChildren(
      h('div', { class: 'sheet-head' }, h('h2', {}, t('pl.nr.his', { name: m.reciter })),
        h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕')),
      h('div', { class: 'menu' }, ...order.map((n) => h('button', { class: 'menu-item nr-surah', onclick: () => { close(); m.playSurah(n); } },
        h('span', { class: 'surah-num' }, String(n)), h('span', {}, name(n))))));
  };
  note();
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  document.body.append(d);
  d.showModal();
}
