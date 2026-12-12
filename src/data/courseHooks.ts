// "Hook" (the lesson rulebook, Marwan 2026-12-12: our own short scenes): one everyday moment, in our own words, that
// opens a hadith's first lesson before the text itself. It only sets the scene (a feeling or a situation); it never
// explains, promises or rewords the hadith, which follows exactly as the source gives it. SAMPLES for Marwan's review
// (Arba'in 1, 13, 15, 16, 18), English and Arabic only; the rest are written once he approves these.
export const HOOKS: Record<number, { en: string; ar: string }> = {
  66511: { en: "You're about to share a good deed online, and you catch yourself wondering how many likes it will get.", ar: 'أنت على وشك أن تنشر عملًا صالحًا، وتجد نفسك تتساءل: كم إعجابًا سيحصد؟' },
  66520: { en: 'Your friend gets the very thing you were hoping for, and a small knot tightens in your chest.', ar: 'صديقك نال الشيء نفسه الذي كنت تتمناه، فتشعر بعقدة صغيرة في صدرك.' },
  5437: { en: "The group chat is making fun of someone who isn't there, and your thumb hovers over the keyboard.", ar: 'المجموعة تسخر من شخص غائب، وإصبعك معلّق فوق لوحة المفاتيح.' },
  4709: { en: 'Your brother took your charger again, and the words are already rising in your throat.', ar: 'أخوك أخذ شاحنك مرة أخرى، والكلمات تصعد إلى حلقك.' },
  4302: { en: 'You snapped at your mother this morning, and now the whole day feels heavy.', ar: 'رفعتَ صوتك على أمك هذا الصباح، والآن يبدو اليوم كله ثقيلًا.' },
};
/** The scene for a hadith in the interface language (none yet outside English and Arabic). */
export function hookOf(id: number): string | null {
  const h = HOOKS[id]; if (!h) return null;
  const l = (document.documentElement.lang || 'en').slice(0, 2);
  return l === 'ar' ? h.ar : l === 'en' ? h.en : null;
}
