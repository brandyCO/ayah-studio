// English interface strings: the source of truth for every language (src/i18n/index.ts).
// {name} = a value filled in by t(key, { name }). Interface words only — never Quran text,
// translations of the meaning or religious wording (those come from the bundled data).
// Only what the first page needs (the mushaf, its bars and sheets, the tab bar): the first load of the website stays
// small (scripts/check-size.mjs). Every other English string is in enLate.ts. A key used by code in the first load
// (src/main.ts and what it imports without import()) belongs here; scripts/check-core-keys.mjs checks it.
const en = {

  // common
  'common.close': 'Close',
  'common.page': 'Page {n}',
  'common.juzPage': 'Juz {juz} · Page {page}',
  'common.ayah': '{n} ayah',
  'common.ayat': '{n} ayat',
  'common.loading': 'Loading…',
  'common.reload': 'Reload',
  'common.wrong': 'Something went wrong',
  'common.backToSurahs': 'Back to surahs',
  'list.surahInfo': '{tr} · {n} ayat',

  // mushaf
  'mushaf.hint': 'Tap the page for the menu · long-press an ayah to make a reel',
  'mushaf.today': 'Today',
  'mushaf.allSurahs': 'All surahs',
  'mushaf.bookmarked': 'Bookmarked {ref}',
  'mushaf.bookmarkRemoved': 'Bookmark removed',
  'mushaf.fontFailed': 'Could not load the page font — check your connection',
  'mushaf.bookmarkMark': 'Bookmark {ref}',
  'bm.title': 'Bookmarks',
  'bm.empty': 'Long-press an ayah, then tap 🔖 to bookmark it.',
  'bm.remove': 'Remove bookmark',
  'bm.pageDate': 'Page {page} · {date}',
  'bm.on': 'Bookmarked on {date}',
  'bm.listenHere': 'Listen from here',
  'bm.reel': 'Turn into reel',

  // Today card
  'today.bookmark': 'Continue from your bookmark · {ref}',
  'today.draft': 'Your reel {ref} is waiting',
  'today.ramadan': 'Ramadan Mubarak · day {day}',
  'today.ramadanLastTen': 'Ramadan Mubarak · day {day} · the last ten nights',

  // selection bar
  'sel.clear': 'Clear selection',
  'sel.listen': 'Listen',
  'sel.listenTitle': 'Listen from here',
  'sel.bookmark': 'Bookmark',
  'sel.bookmarkTitle': 'Bookmark this ayah',
  'sel.translation': 'Translation',
  'sel.reflect': 'Reflect',
  'sel.reflectTitle': 'A private note on this ayah',
  'sel.copy': 'Copy',
  'sel.copyTitle': 'Copy the ayat as text',
  'sel.reel': 'Turn into reel',
  'sel.max': 'Up to {n} ayat per reel for now',
  'sel.seconds': '~{s} s',
  'sel.minutes': '~{m} min {s} s',

  // reader (translation view)
  'reader.hint': 'Long-press an ayah to select it. Drag, or tap another ayah, to extend.',
  'reader.mushaf': 'Mushaf',
  'reader.textSize': 'Text size',
  'ios.photos': 'Photos',
  'ios.files': 'Files → On My iPhone → Monaya',
  'common.surahTitle': '{n}. {name}',

  // tafsir (G4)
  'tafsir.link': 'Tafsir',
  'tafsir.explains': 'Explains {ref} together',
  'tafsir.none': 'No separate tafsir for this ayah; it is explained with the ayat around it.',
  'tafsir.source': 'Read it on Quran.com',
  'tafsir.pick': 'Choose a tafsir',
  'tafsir.failed': 'Could not load the tafsir — check your connection',
  'rf.wroteToday': 'You wrote here today',
  'rf.wroteOn': 'You wrote here on {date}',
  // Bottom tab bar + Create sheet + grouped menu
  'tab.nav': 'Main',
  'tab.read': 'Read',
  'tab.create': 'Create',
  'tab.me': 'Me',
  'tab.learn': 'Learn',
  'tab.goals': 'Goals',
  'sel.memo': 'Memorise',
  'sel.recite': 'Recite',
  'sel.memoTitle': 'Memorise these ayat on the page: listen, practise, then recite them to the app',
  /** sel.memoTitle for builds without voice checking (src/voiceCheck.ts). */
  'sel.memoTitleNv': 'Memorise these ayat on the page: listen, practise, then recite them from memory',
  'tab.ranks': "Ranks",
  'mushaf.listen': 'Listen from this page',
  'mushaf.memorise': 'Memorise this page',
  'mushaf.recite': 'Recite to me: Monaya listens and follows',
  'mushaf.listenMoved': 'Listening is here now: ▶ in the top bar, or long-press an ayah',
  'create.pickHint': 'Long-press an ayah to start · drag or tap another to add more',
  'mushaf.search': 'Search',
  'notif.exportChannel': 'Exporting reels',
  'notif.listenChannel': 'Listening',
  'notif.signedIn': 'Signed in as {name} — syncing',
  'sel.oneSurah': 'A reel uses ayat from one surah',
  'wkg.leftD': '{d} d {h} h',
  'wkg.days': '{d} d',
  'wkg.leftH': '{h} h {m} m',
  'wkg.leftM': '{m} min',
};

import type studio from './enStudio';
import type late from './enLate';
/** Every interface key: the first-load strings here, the rest of the app's (enLate.ts, loaded with the screens that use
 *  them: i18n/late.ts), and the studio's own (enStudio.ts, loaded with the editor). */
export type Key = keyof typeof en | keyof typeof late | keyof typeof studio;
export default en as Record<string, string> as Record<Key, string>;
