// A unit's Guidebook (the book button on its banner, like Duolingo's): what the unit teaches, read before or after its
// lessons. Only sourced text: each hadith's title and the benefits the encyclopedia lists, each ayah with its
// translation, each word with its Quran.com meaning, each letter with words from the Quran that hold it.
// Data views (courseCards.ts `V`): the web draws them (courseScreens.ts), the phone builds them (native/screens).
import type { CourseId, CourseMap, Unit } from '../data/courses';
import { ct } from '../i18n/course';
import { ayahWords, type V } from './courseCards';
import { itemsOf } from './courseRun';

export async function guideView(c: Exclude<CourseId, 'memorise'>, map: CourseMap, u: Unit): Promise<V[]> {
  const it = await itemsOf(c, map, u).catch(() => null);
  if (!it || !it.items.length) return [{ t: 'small', s: ct('c.offline') }];
  if (it.kind === 'hadith') {
    const wis = it.items.filter((x) => x.h?.length);
    return [
      ...(wis.length ? [{ t: 'h3', s: ct('c.wisdoms') } as V] : []),
      ...it.items.map((x): V => ({ t: 'fold', title: x.ti || ct('c.source', { s: x.s }), kids: [ // never a cut hadith
        { t: 'ar', s: x.a, size: 'block' },
        ...(x.t !== x.a ? [{ t: 'tr', s: x.t, dir: x.f ? 'ltr' : undefined } as V] : []),
        ...(x.h?.length ? [{ t: 'list', items: x.h } as V] : []),
        { t: 'small', s: `${ct('c.source', { s: x.s })}${x.g ? ` · ${x.g}` : ''}${x.f ? ` · ${ct('c.english')}` : ''}` },
      ] })),
    ];
  }
  if (it.kind === 'ayah') {
    return [{ t: 'h3', s: ct('c.inUnit') }, ...it.items.map((x): V => ({ t: 'box', cls: 'gb-item', kids: [
      { t: 'kicker', s: x.ref }, { t: 'ar', s: ayahWords(x.words).join(' '), size: 'block', quran: true }, { t: 'tr', s: x.tr, dir: x.trDir }] }))];
  }
  if (it.kind === 'word') return [{ t: 'h3', s: ct('c.keyWords') }, { t: 'words', items: it.items.map((x) => [x.w, x.gloss, x.ayah.ref]) }];
  return [{ t: 'h3', s: ct('c.inUnit') }, { t: 'words', items: it.items.map((x) => [x.l, '', x.starts.slice(0, 3).join(' · ')]) }];
}
