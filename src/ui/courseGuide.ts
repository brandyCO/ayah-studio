// A unit's Guidebook (the book button on its banner, like Duolingo's): what the unit teaches, read before or after its
// lessons. Only sourced text: each hadith's title and the benefits the encyclopedia lists, each ayah with its
// translation, each word with its Quran.com meaning, each letter with words from the Quran that hold it.
import type { CourseId, CourseMap, Unit } from '../data/courses';
import { ct } from '../i18n/course';
import { ayahWords } from './courseCards';
import { itemsOf } from './courseLesson';
import { h } from './dom';

const ar = (t: string, cls = '') => h('span', { class: `cc-ar ${cls}`, lang: 'ar', dir: 'rtl' }, t);

export async function guideItems(c: Exclude<CourseId, 'memorise'>, map: CourseMap, u: Unit): Promise<Node[]> {
  const it = await itemsOf(c, map, u).catch(() => null);
  if (!it || !it.items.length) return [h('p', { class: 'muted' }, ct('c.offline'))];
  if (it.kind === 'hadith') {
    const wis = it.items.filter((x) => x.h?.length);
    return [
      wis.length ? h('h3', { class: 'gb-h' }, ct('c.wisdoms')) : '',
      ...it.items.map((x) => h('details', { class: 'gb-item' },
        h('summary', {}, x.ti || ct('c.source', { s: x.s })), // never a cut hadith
        h('p', { class: 'cc-ar-block hd', lang: 'ar', dir: 'rtl' }, x.a),
        x.t !== x.a ? h('p', { class: 'cc-tr', dir: x.f ? 'ltr' : undefined }, x.t) : '',
        x.h?.length ? h('ul', { class: 'gb-wis' }, ...x.h.map((w) => h('li', {}, w))) : '',
        h('p', { class: 'muted small' }, ct('c.source', { s: x.s }), x.g ? ` · ${x.g}` : '', x.f ? ` · ${ct('c.english')}` : ''))),
    ].filter(Boolean) as Node[];
  }
  if (it.kind === 'ayah') {
    return [h('h3', { class: 'gb-h' }, ct('c.inUnit')), ...it.items.map((x) => h('div', { class: 'gb-item' },
      h('p', { class: 'cc-kicker' }, x.ref),
      h('p', { class: 'cc-ar-block', lang: 'ar', dir: 'rtl' }, ayahWords(x.words).join(' ')),
      h('p', { class: 'cc-tr', dir: x.trDir }, x.tr)))];
  }
  if (it.kind === 'word') {
    return [h('h3', { class: 'gb-h' }, ct('c.keyWords')), h('div', { class: 'gb-words' }, ...it.items.map((x) => h('div', { class: 'gb-word' },
      ar(x.w, 'cc-ar-big'), h('span', {}, x.gloss), h('small', { class: 'muted' }, x.ayah.ref))))];
  }
  return [h('h3', { class: 'gb-h' }, ct('c.inUnit')), h('div', { class: 'gb-words' }, ...it.items.map((x) => h('div', { class: 'gb-word' },
    ar(x.l, 'cc-ar-big'), h('span', { class: 'gb-ex', lang: 'ar', dir: 'rtl' }, x.starts.slice(0, 3).join(' · ')))))];
}
