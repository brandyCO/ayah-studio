// Myth or fact, with source (spec format 10): a claim people make, judged Myth or Fact; the answer always shows the
// hadith's own words that settle it. Only the claims are ours (each a known popular idea or a plain fact of the text,
// for the scholar's review before release); the quote must be found word for word in the hadith shown, or the card is
// not made. English where a language has none yet.
export interface Myth { c: string; fact: boolean; q: string }

const M: Record<string, Record<number, Myth[]>> = {
  en: {
    1: [
      { c: 'If a deed looks good, the intention behind it does not matter.', fact: false, q: 'the reward of deeds depends on intentions' },
      { c: 'Two people can do the same deed and be rewarded differently, because of what each intended.', fact: true, q: 'each person will be rewarded according to what he intended' }],
    2: [
      { c: 'Ihsan just means being polite to people.', fact: false, q: 'It is to worship Allah as if you see Him, for if you do not see Him, He sees you' },
      { c: 'Believing in the divine decree is part of iman.', fact: true, q: 'believe in the divine decree, the pleasant and unpleasant aspects thereof' }],
    3: [
      { c: 'Islam is only belief in the heart; prayer and fasting are extras.', fact: false, q: 'Islam is built on five' },
      { c: 'Fasting Ramadan is one of the five things Islam is built on.', fact: true, q: 'fasting Ramadān' }],
  },
  ar: {
    1: [
      { c: 'إذا كان العمل في ظاهره حسنًا فلا تهمّ النيّة.', fact: false, q: 'إنَّمَا الأَعْمَالُ بِالنِّيَّاتِ' },
      { c: 'قد يعمل شخصان العمل نفسه ويختلف أجرهما بحسب نيّة كلٍّ منهما.', fact: true, q: 'وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى' }],
    2: [
      { c: 'الإحسان يعني فقط أن تكون لطيفًا مع الناس.', fact: false, q: 'أَنْ تَعْبُدَ اللهَ كَأَنَّكَ تَرَاهُ' },
      { c: 'الإيمان بالقدر من الإيمان.', fact: true, q: 'وَتُؤْمِنَ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ' }],
    3: [
      { c: 'الإسلام إيمان في القلب فقط، والصلاة والصيام أمور إضافية.', fact: false, q: 'بُنِيَ الإِسْلَامُ عَلَى خَمْسٍ' },
      { c: 'صوم رمضان من الخمس التي بُني عليها الإسلام.', fact: true, q: 'وَصَوْمِ رَمَضَانَ' }],
  },
};

/** The claims for Arba'in hadith `no` (1-based) in `lang`, English when that language has none. */
export function mythsOf(no: number, lang: string): Myth[] { return M[lang]?.[no] ?? M.en[no] ?? []; }
