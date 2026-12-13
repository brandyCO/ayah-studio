// The search screen's welcome (Marwan 2026-12-05, Duolingo level): with nothing typed yet, the user's character, one
// line on what can be searched and four examples to tap, in the forms parseJump() and the name search understand.
// Shared by the page (surahList.ts) and the phone (native/screens/surahList.ts).
import { lang } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import type { SurahMeta } from '../data/quran';

export function searchExamples(meta: SurahMeta[]): string[] {
  return lang() === 'ar'
    ? ['2:255', 'الكهف', 'جزء 30', 'صفحة 50']
    : ['2:255', meta[17]?.en ?? 'Al-Kahf', 'juz 30', 'page 50'];
}
