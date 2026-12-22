// A story to think about (Marwan 22 Dec, plan item 15; parked idea of 5 Dec): a short everyday story in our own words,
// acted by one of the lesson's cast, with a question; whatever is picked, the answer shows the hadith's own words with
// their source (hadithCards.ts keyLine, never retyped here). Only the story and the choices are ours, and they are
// labelled as a story; the problem comes from what the encyclopedia says the hadith teaches. Hadiths 1–3 first.
import type { CastId } from '../ui/courseCast';

export interface Story { cast: CastId; panels: string[]; q: string; opts: string[]; /** the friend's reply: [to the one that fits, to the others] */ re: [string, string] }

const S: Record<string, Record<number, Story[]>> = {
  en: {
    1: [{ cast: 'yusuf', panels: [
      'For a month Yusuf carried his old neighbour’s shopping up four flights of stairs. Nobody saw.',
      'Then a camera crew came to film the street. He rushed down to carry her bags again, smiling at the lens.',
      'That night he wondered: which of those days did Allah count the most?'],
      q: 'What decides what Yusuf’s help was worth?', opts: ['Why he did it', 'How many people watched', 'How heavy the bags were'],
      re: ['So the quiet days were the treasure. Next time, no camera.', 'Hmm… the camera can’t see what was in my heart.'] }],
    2: [{ cast: 'layla', panels: [
      'Layla never misses a prayer. But lately her mind is on her phone from the first takbir to the salam.',
      'Tonight she finished Isha and could not remember a single word she had said.'],
      q: 'What would help Layla most?', opts: ['Pray as if she sees Allah, knowing He sees her', 'Pray faster so it is over sooner', 'Wait until she feels focused'],
      re: ['He sees me even when my mind wanders… I’ll start again, slowly.', 'That won’t bring my heart back. I need to remember Who I’m standing before.'] }],
    3: [{ cast: 'karim', panels: [
      'Karim fasts every Ramadan and gives to charity. But since he started work he keeps putting off his prayers.',
      '“I’m a good person,” he tells himself. “The rest can wait.”'],
      q: 'What is Karim forgetting?', opts: ['Islam is built on five things together, and prayer is one of them', 'Being kind is enough on its own', 'He can make the prayers up when he retires'],
      re: ['A house on four pillars wobbles… I’ll put the prayers back in my day.', 'I thought good deeds covered it. But the building needs every pillar.'] }],
  },
  ar: {
    1: [{ cast: 'yusuf', panels: [
      'شهرًا كاملًا ويوسف يحمل أغراض جارته العجوز إلى الطابق الرابع. لم يره أحد.',
      'ثم جاء فريق تصوير إلى الشارع، فأسرع يحمل أكياسها من جديد وهو يبتسم للكاميرا.',
      'وفي الليل سأل نفسه: أيّ تلك الأيام أعظم عند الله؟'],
      q: 'ما الذي يحدّد قيمة ما فعله يوسف؟', opts: ['لماذا فعله', 'كم شخصًا شاهده', 'ثقل الأكياس'],
      re: ['يعني الأيام الهادئة كانت هي الكنز. المرة الجاية بلا كاميرا.', 'همم… الكاميرا لا ترى ما في قلبي.'] }],
    2: [{ cast: 'layla', panels: [
      'ليلى لا تترك صلاة. لكن بالها هذه الأيام مع جوالها من تكبيرة الإحرام إلى السلام.',
      'الليلة أنهت العشاء ولم تتذكّر كلمة واحدة قالتها.'],
      q: 'ما الذي يساعد ليلى أكثر؟', opts: ['أن تصلّي كأنها ترى الله، فإن لم تكن تراه فهو يراها', 'أن تسرع لتنتهي بسرعة', 'أن تنتظر حتى تشعر بالتركيز'],
      re: ['هو يراني حتى لو سرحت… سأبدأ من جديد، على مهل.', 'هذا لن يعيد قلبي. لازم أتذكّر بين يدي مَن أقف.'] }],
    3: [{ cast: 'karim', panels: [
      'كريم يصوم كل رمضان ويتصدّق. لكنه منذ بدأ العمل وهو يؤجّل صلواته.',
      'يقول لنفسه: «أنا إنسان طيب، والباقي ينتظر».'],
      q: 'ما الذي نسيه كريم؟', opts: ['الإسلام بُني على خمس معًا، والصلاة منها', 'الطيبة وحدها تكفي', 'يقضي الصلوات حين يتقاعد'],
      re: ['بيت على أربعة أعمدة يميل… سأعيد الصلوات إلى يومي.', 'ظننت الأعمال الطيبة تكفي. لكن البناء يحتاج كل أعمدته.'] }],
  },
};

/** Hadith `no`'s `v`th story in the reader's language (English where a language has none yet). */
export function storyOf(no: number, v: number, lang: string): { s: Story; lang: string } | null {
  const l = S[lang]?.[no] ? lang : 'en';
  const list = S[l]?.[no];
  return list?.length ? { s: list[v % list.length], lang: l } : null;
}
