import { icon } from './icons';
// Translation reading view: one card per ayah with Arabic + English. Same selection gestures as
// the mushaf view (long-press, drag, tap to extend).
import { loadMeta, surahText, surahTranslation } from '../data/quran';
import { currentTranslation, translationInfo } from '../data/translations';
import { surahMeaning, surahName, t } from '../i18n';
import { h } from './dom';
import { setReaderMode } from './prefs';
// The reflections sheet loads on first use (out of the first load).
const openReflection = (...a: Parameters<typeof import('./reflections').openReflection>) => import('./reflections').then((m) => m.openReflection(...a));
import { selectionController } from './selection';
import { tafsirToggle } from './tafsir';

export async function showReader(root: HTMLElement, n: number, focusAyah?: number): Promise<() => void> {
  const info = translationInfo(currentTranslation());
  const [meta, arabic, english] = await Promise.all([loadMeta(), surahText(n), surahTranslation(n, info.id)]);
  const s = meta[n - 1];

  const cards = arabic.map((text, i) =>
    h('article', { class: 'ayah', 'data-s': String(n), 'data-a': String(i + 1) },
      h('div', { class: 'ayah-ar', lang: 'ar', dir: 'rtl' }, text),
      h('p', { class: 'ayah-en', lang: info.lang, dir: info.dir }, h('span', { class: 'ayah-num', dir: 'ltr' }, `${n}:${i + 1}`), english[i]),
      tafsirToggle(n, i + 1)));
  const listEl = h('main', { class: 'ayat' }, ...cards);

  const sel = selectionController({
    meta,
    area: listEl,
    paint: (sel) => cards.forEach((c, i) => {
      const k = i + 1;
      const on = !!sel && k >= sel.lo && k <= sel.hi;
      c.classList.toggle('sel', on);
      c.classList.toggle('sel-first', on && k === sel!.lo);
      c.classList.toggle('sel-last', on && k === sel!.hi);
    }),
    onReflect: (x) => { sel.clear(); void openReflection(meta, x.surah, x.lo); },
    onMemorise: (x) => { sel.clear(); location.hash = `#/learn/${x.surah}/m${x.lo}-${x.hi}`; },
  });

  root.append(
    h('header', { class: 'topbar' },
      h('a', { class: 'icon-btn back-btn', href: '#/', 'aria-label': t('mushaf.allSurahs') }, icon('back', 22)),
      h('div', { class: 'brand' }, h('h1', {}, t('common.surahTitle', { n: s.n, name: surahName(s) })), h('p', { class: 'muted' }, t('list.surahInfo', { tr: surahMeaning(s), n: s.ayahs }))),
      sizeBtn(),
      h('button', { class: 'chip', onclick: () => { setReaderMode('mushaf'); window.dispatchEvent(new HashChangeEvent('hashchange')); } }, t('reader.mushaf'))),
    h('p', { class: 'hint muted' }, t('reader.hint')),
    listEl,
    sel.bar,
  );

  if (focusAyah && cards[focusAyah - 1]) {
    requestAnimationFrame(() => cards[focusAyah - 1].scrollIntoView({ block: 'center' }));
  }

  return () => sel.destroy();
}

/** Reader text size (Arabic and translation together): each tap goes one step bigger, then back to
 *  the smallest. Kept on this device. */
const SIZES = [1, 1.15, 1.3, 1.5, 0.9];
const readSize = () => { try { const v = Number(localStorage.getItem('readerText')); return SIZES.includes(v) ? v : 1; } catch { return 1; } };
function sizeBtn(): HTMLElement {
  const label = t('reader.textSize');
  const apply = (v: number) => document.documentElement.style.setProperty('--reader-scale', String(v));
  apply(readSize());
  return h('button', {
    class: 'chip', 'aria-label': label, title: label,
    onclick: () => {
      const v = SIZES[(SIZES.indexOf(readSize()) + 1) % SIZES.length];
      try { localStorage.setItem('readerText', String(v)); } catch { /* ignore */ }
      apply(v);
    },
  }, h('span', { 'aria-hidden': 'true', style: 'font-size: 13px' }, 'A'), h('span', { 'aria-hidden': 'true', style: 'font-size: 18px; font-weight: 800' }, 'A'));
}
