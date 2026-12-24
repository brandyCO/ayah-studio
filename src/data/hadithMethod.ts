// The hadith method (Marwan approved 22 Dec, doc "How Monaya teaches a hadith"): what a hadith's lessons teach around
// its words. Written natively in each language (never translated word for word from another). Rules kept by this file:
//  - The hadith's own words never come from here: the Arabic, its translation, source and grade come from the course
//    data (HadeethEnc). `words[].ar` must be found letter for letter in the hadith's own voweled Arabic (checked at use).
//  - What scholars said (Its place) names who said it; benefits come from HadeethEnc's own list (the unit data's `h`),
//    never from here; explanations follow HadeethEnc's explanation (`e`) of the same hadith.
//  - Stories, chats, plans and situations are our own words, labelled as such, and never put words in the Prophet's ﷺ
//    mouth; no Prophet, Companion or person from the hadith's story is shown.
// Languages other than English and Arabic: hadithMethodL10n.ts (loaded with the course).
import type { CastId } from '../ui/courseCast';

/** A question from the meaning bank: `opts[0]` is the best answer; `ex` the one-line why shown after any answer. */
export interface Ask { q: string; opts: string[]; ex: string }
export interface Method {
  /** Its place: what scholars said about this hadith, and who said it */
  place: { s: string; by: string };
  /** key words: Arabic exactly as in the hadith, root letters, meaning (and, for non-Arabic readers, a transliteration) */
  words: { ar: string; root: string; m: string; tl?: string }[];
  /** core meaning in three short steps */
  core: [string, string, string];
  /** the hadith map: a picture of the meaning, built part by part (in order) */
  map: { title: string; parts: string[] };
  /** Why? questions (the first while learning, the second in the Boss) */
  why: [Ask, Ask];
  /** Try it today: "when… then I will…" plans to pick from */
  plans: [string, string, string];
  /** the story from lesson 1 closing the right way (lesson 6), and the line drawn on the story's scene with the map (lesson 3) */
  ending: string[];
  mapLine: string;
  /** a related ayah (Quran text from the bundled mushaf data) and why it is linked */
  connect: { s: number; a: number; why: string };
  /** explain it to a friend: the friend's question, the clearest answer first, their reply */
  explain: { cast: CastId; ask: string; opts: string[]; re: string };
  /** situations this hadith answers (Which hadith fits?) */
  fits: [string, string];
  /** the Boss's real-life situation (opts[0] fits) */
  boss: Ask;
  /** His picture: the hadith's own likeness (objects only, courseScenes picId), and what it means (opts[0] fits); only
   *  where the hadith itself carries a picture */
  pic?: Ask;
  /** a short name for the hadith on Which hadith fits? (the topic, not its words); also its unit's title outside Arabic */
  name: string;
  /** Arabic only: the unit's title when the encyclopedia's is too long, a phrase found verbatim in the hadith */
  key?: string;
}

const M: Record<string, Record<number, Method>> = {
  en: {
    1: {
      place: { s: 'Al-Bukhari opened his whole Sahih with this hadith. Imam al-Shafi’i called it a third of knowledge, and Imam Ahmad named it one of three hadiths that Islam rests on.', by: 'Ibn Rajab, Jami’ al-‘Ulum wal-Hikam' },
      words: [
        { ar: 'الأَعْمَالُ', root: 'ع م ل', m: 'deeds, actions', tl: 'al-a‘māl' },
        { ar: 'بِالنِّيَّاتِ', root: 'ن و ي', m: 'by intentions', tl: 'bin-niyyāt' },
        { ar: 'امْرِئٍ', root: 'م ر ء', m: 'a person', tl: 'imri’' },
        { ar: 'نَوَى', root: 'ن و ي', m: 'he intended', tl: 'nawā' },
        { ar: 'هِجْرَتُهُ', root: 'ه ج ر', m: 'his emigration', tl: 'hijratuhu' },
        { ar: 'لِدُنْيَا', root: 'د ن و', m: 'for this world', tl: 'li-dunyā' },
      ],
      core: ['Every deed starts in the heart, with an intention.', 'The same deed can be worship or not, by what you intend.', 'You get what you meant: Allah’s reward, or only the worldly thing.'],
      map: { title: 'One road, two ends', parts: ['The same deed', 'The intention behind it', 'What the person gets'] },
      why: [
        { q: 'Why does the hadith give emigration as its example?', opts: ['The same big deed can lead to very different rewards', 'Emigration was the only deed that needed an intention', 'Because everyone has to emigrate'], ex: 'Two people make the same journey: one for Allah and His Messenger, one for something of this world. Same steps, different reward.' },
        { q: 'Two students study the same hours. Why can one be rewarded and the other not?', opts: ['Their intentions are different', 'One of them studied harder', 'Only religious study is ever rewarded'], ex: 'An ordinary deed done to draw close to Allah is rewarded; the same deed done for a worldly gain gets only that gain.' },
      ],
      plans: ['When I start my homework, I will intend it for Allah and to benefit people.', 'When I eat, I will intend to get strength to worship Allah.', 'When I help at home, I will do it for Allah, not to be thanked.'],
      ending: ['A week later Yusuf carried the bags up again. No camera, nobody on the stairs.', 'He smiled anyway. This time he knew exactly who it was for.'],
      mapLine: 'Same stairs, same bags. What changed was why.',
      connect: { s: 98, a: 5, why: 'Allah commands sincerity: worship done for Him alone.' },
      explain: { cast: 'layla', ask: 'what does “deeds are by intentions” actually mean? 🤔', opts: ['The reason in your heart decides what a deed is worth with Allah', 'A good intention makes any action okay', 'You only need to intend, you don’t have to act'], re: 'ohh that makes sense. thank you 🤍' },
      fits: ['You help a friend and secretly hope others will notice.', 'You wonder whether eating a meal can ever be rewarded.'],
      boss: { q: 'Omar wants to volunteer mainly to put it on his CV. What does this hadith tell him?', opts: ['Keep volunteering, and make his intention for Allah too', 'Volunteering for a CV is forbidden', 'Intentions don’t matter as long as people are helped'], ex: 'What he gets follows what he intends, so the same hours can also be worship.' },
      name: 'Deeds are by intentions',
    },
    2: {
      place: { s: 'At its end the Prophet ﷺ said the questioner was Jibril, who came to teach the people their religion. It brings together the three levels of the religion: Islam, Iman and Ihsan, the highest.', by: 'The hadith itself, with HadeethEnc’s benefits' },
      words: [
        { ar: 'الْإِسْلَامُ', root: 'س ل م', m: 'Islam: submitting to Allah', tl: 'al-islām' },
        { ar: 'الْإِيمَانِ', root: 'أ م ن', m: 'faith, believing', tl: 'al-īmān' },
        { ar: 'الْإِحْسَانِ', root: 'ح س ن', m: 'excellence, doing it beautifully', tl: 'al-iḥsān' },
        { ar: 'تَرَاهُ', root: 'ر أ ي', m: 'you see Him', tl: 'tarāhu' },
        { ar: 'السَّاعَةِ', root: 'س و ع', m: 'the Hour (the Last Day)', tl: 'as-sā‘ah' },
        { ar: 'أَمَارَتِهَا', root: 'أ م ر', m: 'its signs', tl: 'amāratihā' },
      ],
      core: ['Islam is what we do outwardly: the five pillars.', 'Iman is what we believe inwardly: six things held in the heart.', 'Ihsan is the highest: worship Allah as if you see Him, knowing that He sees you.'],
      map: { title: 'Three levels of the religion', parts: ['Islam: the five pillars', 'Iman: the six beliefs', 'Ihsan: worship as if you see Him'] },
      why: [
        { q: 'Why did the questioner ask about things he already knew?', opts: ['So the people listening could learn them', 'To test whether the Prophet ﷺ knew', 'Because he had forgotten'], ex: 'A scholar may be asked about something the questioner already knows so that others can learn it.' },
        { q: 'Why was the answer about the Hour “the one asked knows no more than the one asking”?', opts: ['Only Allah knows when the Hour will come', 'He did not want to frighten them', 'The answer was kept for another day'], ex: 'Knowing when the Hour comes is knowledge Allah kept to Himself alone.' },
      ],
      plans: ['When I stand for prayer, I will remember that Allah sees me.', 'When I am alone with my phone, I will remember that Allah sees me.', 'When I ask my teacher something, I will sit and ask politely.'],
      ending: ['The next night Layla left her phone in another room before Isha.', 'She prayed slowly, remembering that Allah saw her. For the first time in weeks, she felt she had really prayed.'],
      mapLine: 'Layla prays already. The next level is praying as if she sees Him.',
      connect: { s: 2, a: 285, why: 'The believers believe in Allah, His angels, His books and His messengers, as the hadith describes Iman.' },
      explain: { cast: 'karim', ask: 'ok what’s the difference between Islam, Iman and Ihsan? 😅', opts: ['Islam is what you do, Iman is what you believe, Ihsan is worshipping as if you see Allah', 'They are three names for the same thing', 'Ihsan just means being nice to people'], re: 'that’s actually so clear. saving this 📌' },
      fits: ['You pray quickly, thinking no one will notice.', 'A friend asks you what Muslims believe in.'],
      boss: { q: 'Layla is alone and tempted to cheat on an online test. Which part of this hadith helps her most?', opts: ['Ihsan: even when you don’t see Him, He sees you', 'The pillars of Islam', 'The signs of the Hour'], ex: 'Ihsan is worshipping Allah as if you see Him; if you do not see Him, He sees you.' },
      name: 'Islam, Iman and Ihsan',
    },
    3: {
      place: { s: 'The Prophet ﷺ likened Islam to a well-built building standing on five pillars. The two testimonies are one pillar, because neither can stand without the other.', by: 'HadeethEnc, explanation of this hadith' },
      words: [
        { ar: 'بُنِيَ', root: 'ب ن ي', m: 'was built', tl: 'buniya' },
        { ar: 'خَمْسٍ', root: 'خ م س', m: 'five', tl: 'khams' },
        { ar: 'شَهَادَةِ', root: 'ش ه د', m: 'testifying', tl: 'shahādah' },
        { ar: 'إِقَامِ', root: 'ق و م', m: 'establishing', tl: 'iqām' },
        { ar: 'إِيتَاءِ', root: 'أ ت ي', m: 'giving', tl: 'ītā’' },
        { ar: 'صَوْمِ', root: 'ص و م', m: 'fasting', tl: 'ṣawm' },
      ],
      core: ['Islam is like a building held up by five pillars.', 'The two testimonies come first: every word and deed rests on them.', 'Prayer, Zakah, Hajj and fasting stand with them. A building needs all its pillars.'],
      map: { title: 'A building on five pillars', parts: ['The two testimonies', 'Prayer', 'Zakah', 'Hajj to the House', 'Fasting Ramadan'] },
      why: [
        { q: 'Why does the hadith count the two testimonies as one pillar?', opts: ['Neither is valid without the other', 'They are always said at the same moment', 'To make the number come to five'], ex: 'The two testimonies go together: one is not accepted without the other, so they are one pillar.' },
        { q: 'Why does the hadith picture Islam as a building?', opts: ['A building stands on its pillars, and Islam stands on these five', 'Because Muslims build masjids', 'To show that Islam is very old'], ex: 'Like a building on its pillars, Islam is carried by these five, and the rest of it completes the building.' },
      ],
      plans: ['When I hear the adhan, I will stop and get ready to pray.', 'When I receive money, I will learn what Zakah asks of me.', 'When I wake up, I will say the two testimonies and think about them.'],
      ending: ['That week Karim set an alarm for every prayer at work.', 'Asr in a quiet corner, Maghrib before his bus. “Five pillars,” he thought. “Not four.”'],
      mapLine: 'Karim kept two pillars and let one fall. A building needs all five.',
      connect: { s: 2, a: 43, why: 'Allah commands prayer and Zakah together: two of the five pillars.' },
      explain: { cast: 'noura', ask: 'my cousin says Islam is just being a good person. what do I tell him? 🤔', opts: ['Being good matters, and Islam is built on five pillars: the testimonies, prayer, Zakah, Hajj and fasting', 'He’s right, nothing else is needed', 'Tell him only prayer matters'], re: 'ok that’s a really good way to put it 🙏' },
      fits: ['Your week is busy and you think about skipping a prayer.', 'You get your first salary and wonder what you owe.'],
      boss: { q: 'Noura’s friend prays but says fasting Ramadan is optional. What does this hadith show?', opts: ['Fasting Ramadan is one of the five pillars Islam is built on', 'Only prayer is a pillar', 'Each person picks the pillars they like'], ex: 'Islam is built on five, and fasting Ramadan is one of them.' },
      pic: { q: 'The Prophet ﷺ pictured Islam as a building. What do the five pillars stand for?', opts: ['The five things Islam is built on, from the two testimonies to Hajj', 'Five good habits a Muslim may pick from', 'The five daily prayers only'], ex: 'Islam is built on five: the testimonies, prayer, zakah, Hajj and fasting Ramadan.' },
      name: 'Islam is built on five',
    },
  },
  ar: {
    1: {
      place: { s: 'افتتح البخاري صحيحه كلّه بهذا الحديث. وقال الإمام الشافعي إنه ثلث العلم، وعدّه الإمام أحمد أحد ثلاثة أحاديث يقوم عليها الإسلام.', by: 'ابن رجب، جامع العلوم والحكم' },
      words: [
        { ar: 'الأَعْمَالُ', root: 'ع م ل', m: 'ما يفعله الإنسان من قول أو فعل' },
        { ar: 'بِالنِّيَّاتِ', root: 'ن و ي', m: 'بالقصد الذي في القلب' },
        { ar: 'امْرِئٍ', root: 'م ر ء', m: 'إنسان' },
        { ar: 'نَوَى', root: 'ن و ي', m: 'قصد بقلبه' },
        { ar: 'هِجْرَتُهُ', root: 'ه ج ر', m: 'انتقاله من بلد إلى بلد' },
        { ar: 'لِدُنْيَا', root: 'د ن و', m: 'لشيء من متاع هذه الحياة' },
      ],
      core: ['كل عمل يبدأ من القلب، بنيّة.', 'العمل نفسه قد يكون عبادة أو لا يكون، بحسب ما تنويه.', 'لك ما قصدت: أجر الله، أو الشيء الدنيوي وحده.'],
      map: { title: 'طريق واحد ونهايتان', parts: ['العمل نفسه', 'النية التي وراءه', 'ما يناله صاحبه'] },
      why: [
        { q: 'لماذا ضرب الحديث المثل بالهجرة؟', opts: ['لأن العمل الكبير نفسه قد ينتهي إلى أجور مختلفة جدًا', 'لأن الهجرة وحدها هي التي تحتاج إلى نية', 'لأن على كل الناس أن يهاجروا'], ex: 'رجلان يقطعان الطريق نفسه: أحدهما لله ورسوله، والآخر لشيء من الدنيا. الخطوات واحدة، والأجر مختلف.' },
        { q: 'طالبان يذاكران الساعات نفسها. لماذا قد يؤجر أحدهما دون الآخر؟', opts: ['لأن نيتيهما مختلفتان', 'لأن أحدهما اجتهد أكثر', 'لأن المذاكرة الدينية وحدها يؤجر عليها'], ex: 'العمل العادي إذا قُصد به التقرب إلى الله نال صاحبه الأجر، ومن قصد به منفعة دنيوية لم ينل إلا تلك المنفعة.' },
      ],
      plans: ['حين أبدأ واجبي المدرسي، سأنويه لله ولنفع الناس.', 'حين آكل، سأنوي أن أتقوّى على طاعة الله.', 'حين أساعد في البيت، سأفعل ذلك لله لا لأُشكر.'],
      ending: ['بعد أسبوع حمل يوسف الأكياس مرة أخرى. لا كاميرا، ولا أحد على الدرج.', 'وابتسم مع ذلك. هذه المرة كان يعرف تمامًا لمن يفعلها.'],
      mapLine: 'الدرج نفسه والأكياس نفسها. الذي تغيّر هو السبب.',
      connect: { s: 98, a: 5, why: 'يأمر الله بالإخلاص: أن تكون العبادة له وحده.' },
      explain: { cast: 'layla', ask: 'شو يعني «إنما الأعمال بالنيات» بالضبط؟ 🤔', opts: ['السبب اللي في قلبك هو اللي يحدد قيمة العمل عند الله', 'النية الطيبة تخلّي أي تصرف مقبول', 'يكفي تنوي، ما يلزم تعمل'], re: 'آه هيك صارت واضحة، شكرًا 🤍' },
      fits: ['تساعد صديقك وتتمنى في سرّك أن يلاحظ الناس ذلك.', 'تتساءل: هل يمكن أن أؤجر على طعامي؟'],
      boss: { q: 'يريد عمر أن يتطوع ليضيف ذلك إلى سيرته الذاتية أولًا. ماذا يقول له هذا الحديث؟', opts: ['أن يستمر في التطوع وينويه لله أيضًا', 'أن التطوع لأجل السيرة الذاتية حرام', 'أن النية لا تهم ما دام الناس ينتفعون'], ex: 'ما يناله تابع لما ينويه، فالساعات نفسها يمكن أن تكون عبادة أيضًا.' },
      name: 'إنما الأعمال بالنيات',
    },
    2: {
      place: { s: 'في آخره أخبر النبي ﷺ أن السائل جبريل جاء يعلّم الناس دينهم. وهو يجمع مراتب الدين الثلاث: الإسلام، ثم الإيمان، ثم الإحسان وهو أعلاها.', by: 'نص الحديث، مع فوائد الموسوعة الحديثية' },
      words: [
        { ar: 'الْإِسْلَامُ', root: 'س ل م', m: 'الاستسلام لله والانقياد له' },
        { ar: 'الْإِيمَانِ', root: 'أ م ن', m: 'التصديق الذي في القلب' },
        { ar: 'الْإِحْسَانِ', root: 'ح س ن', m: 'إتقان العبادة وإحسانها' },
        { ar: 'تَرَاهُ', root: 'ر أ ي', m: 'تبصره بعينك' },
        { ar: 'السَّاعَةِ', root: 'س و ع', m: 'يوم القيامة' },
        { ar: 'أَمَارَتِهَا', root: 'أ م ر', m: 'علاماتها' },
      ],
      core: ['الإسلام ما نفعله ظاهرًا: الأركان الخمسة.', 'الإيمان ما نصدّق به باطنًا: ستة أمور في القلب.', 'الإحسان أعلاها: أن تعبد الله كأنك تراه، وأنت تعلم أنه يراك.'],
      map: { title: 'مراتب الدين الثلاث', parts: ['الإسلام: الأركان الخمسة', 'الإيمان: الأصول الستة', 'الإحسان: أن تعبد الله كأنك تراه'] },
      why: [
        { q: 'لماذا سأل السائل عن أمور يعرفها؟', opts: ['ليتعلمها الحاضرون', 'ليختبر هل يعلمها النبي ﷺ', 'لأنه نسيها'], ex: 'قد يُسأل العالم عمّا يعرفه السائل ليتعلّم غيره.' },
        { q: 'لماذا كان الجواب عن الساعة «ما المسؤول عنها بأعلم من السائل»؟', opts: ['لأن وقت الساعة لا يعلمه إلا الله', 'لأنه لم يرد أن يخيفهم', 'لأن الجواب أُجّل إلى يوم آخر'], ex: 'علم الساعة مما استأثر الله بعلمه.' },
      ],
      plans: ['حين أقوم للصلاة، سأتذكر أن الله يراني.', 'حين أكون وحدي مع هاتفي، سأتذكر أن الله يراني.', 'حين أسأل معلمي، سأجلس وأسأل بأدب.'],
      ending: ['في الليلة التالية تركت ليلى هاتفها في غرفة أخرى قبل العشاء.', 'وصلّت على مهل، تتذكر أن الله يراها. لأول مرة منذ أسابيع شعرت أنها صلّت حقًا.'],
      mapLine: 'ليلى تصلي أصلًا. المرتبة التالية أن تصلي كأنها ترى الله.',
      connect: { s: 2, a: 285, why: 'المؤمنون يؤمنون بالله وملائكته وكتبه ورسله، كما وصف الحديث الإيمان.' },
      explain: { cast: 'karim', ask: 'طيب شو الفرق بين الإسلام والإيمان والإحسان؟ 😅', opts: ['الإسلام اللي تعمله، والإيمان اللي تصدّقه، والإحسان إنك تعبد الله كأنك تشوفه', 'ثلاث أسماء لنفس الشي', 'الإحسان يعني بس تكون لطيف مع الناس'], re: 'والله صارت واضحة جدًا، رح أحفظها 📌' },
      fits: ['تصلي بسرعة وتظن أن أحدًا لن يلاحظ.', 'يسألك صديق: بماذا يؤمن المسلمون؟'],
      boss: { q: 'ليلى وحدها، وتُغريها فكرة الغش في اختبار على الإنترنت. أي جزء من الحديث يعينها أكثر؟', opts: ['الإحسان: إن لم تكن تراه فإنه يراك', 'أركان الإسلام', 'علامات الساعة'], ex: 'الإحسان أن تعبد الله كأنك تراه، فإن لم تكن تراه فإنه يراك.' },
      name: 'الإسلام والإيمان والإحسان',
      key: 'أن تعبد الله كأنك تراه',
    },
    3: {
      place: { s: 'شبّه النبي ﷺ الإسلام ببناء محكم قائم على خمسة أركان. والشهادتان ركن واحد، لأن إحداهما لا تنفك عن الأخرى.', by: 'الموسوعة الحديثية، شرح هذا الحديث' },
      words: [
        { ar: 'بُنِيَ', root: 'ب ن ي', m: 'أُقيم وشُيّد' },
        { ar: 'خَمْسٍ', root: 'خ م س', m: 'خمسة أركان' },
        { ar: 'شَهَادَةِ', root: 'ش ه د', m: 'الإقرار والاعتراف' },
        { ar: 'إِقَامِ', root: 'ق و م', m: 'أداء الصلاة كما أمر الله' },
        { ar: 'إِيتَاءِ', root: 'أ ت ي', m: 'إعطاء' },
        { ar: 'صَوْمِ', root: 'ص و م', m: 'الإمساك عن الطعام والشراب من الفجر إلى المغرب' },
      ],
      core: ['الإسلام كالبناء الذي تحمله خمسة أركان.', 'الشهادتان أولًا: عليهما يقوم كل قول وعمل.', 'والصلاة والزكاة والحج والصوم معهما. والبناء يحتاج إلى كل أركانه.'],
      map: { title: 'بناء على خمسة أركان', parts: ['الشهادتان', 'الصلاة', 'الزكاة', 'حج البيت', 'صوم رمضان'] },
      why: [
        { q: 'لماذا عدّ الحديث الشهادتين ركنًا واحدًا؟', opts: ['لأن إحداهما لا تصح إلا بالأخرى', 'لأنهما تقالان دائمًا في اللحظة نفسها', 'ليصير العدد خمسة'], ex: 'الشهادتان متلازمتان، فلا تصح إحداهما إلا بالأخرى، لذا جُعلتا ركنًا واحدًا.' },
        { q: 'لماذا صوّر الحديث الإسلام بناءً؟', opts: ['لأن البناء يقوم على أركانه، والإسلام يقوم على هذه الخمسة', 'لأن المسلمين يبنون المساجد', 'ليبيّن أن الإسلام قديم جدًا'], ex: 'كما يقوم البناء على أركانه، يقوم الإسلام على هذه الخمسة، وبقية خصاله تتمة البناء.' },
      ],
      plans: ['حين أسمع الأذان، سأتوقف وأستعد للصلاة.', 'حين يصلني مال، سأتعلّم ما تطلبه مني الزكاة.', 'حين أستيقظ، سأقول الشهادتين وأتأمل معناهما.'],
      ending: ['في ذلك الأسبوع ضبط كريم منبّهًا لكل صلاة في العمل.', 'العصر في زاوية هادئة، والمغرب قبل الحافلة. قال في نفسه: «خمسة أركان، لا أربعة».'],
      mapLine: 'حافظ كريم على ركنين وترك ركنًا يسقط. البناء يحتاج الخمسة كلها.',
      connect: { s: 2, a: 43, why: 'يأمر الله بالصلاة والزكاة معًا: ركنان من الأركان الخمسة.' },
      explain: { cast: 'noura', ask: 'ابن عمي يقول إن الإسلام مجرد إنك تكون إنسان طيب. شو أقول له؟ 🤔', opts: ['الطيبة مهمة، والإسلام مبني على خمسة أركان: الشهادتان والصلاة والزكاة والحج والصوم', 'معه حق، ما في شي غير هيك', 'قول له إن الصلاة بس هي المهمة'], re: 'حلوة كثير هالطريقة بالشرح 🙏' },
      fits: ['أسبوعك مزدحم وتفكر في ترك صلاة.', 'استلمت أول راتب وتتساءل ما الذي عليك.'],
      boss: { q: 'صديقة نورة تصلي لكنها تقول إن صوم رمضان اختياري. ماذا يبيّن هذا الحديث؟', opts: ['أن صوم رمضان أحد الأركان الخمسة التي بُني عليها الإسلام', 'أن الصلاة وحدها ركن', 'أن كل إنسان يختار ما يشاء من الأركان'], ex: 'بُني الإسلام على خمس، وصوم رمضان منها.' },
      pic: { q: 'شبّه النبي ﷺ الإسلام ببناء. علامَ تدل الأعمدة الخمسة؟', opts: ['الأركان الخمسة التي بُني عليها الإسلام، من الشهادتين إلى الحج', 'خمس عادات حسنة يختار المسلم منها ما يشاء', 'الصلوات الخمس وحدها'], ex: 'بُني الإسلام على خمس: الشهادتين والصلاة والزكاة والحج وصوم رمضان.' },
      name: 'بني الإسلام على خمس',
    },
  },
};

let extra: Record<string, Record<number, Method>> | null = null;
/** The other languages (written for each, lazy). */
export async function loadMethodL10n() {
  if (extra) return;
  try { extra = (await import('./hadithMethodL10n')).METHOD_L10N; } catch { extra = {}; }
}
/** Hadith `no`'s method content in language `l` (English where a language has none yet), or null when the hadith has none. */
export function methodOf(no: number, l: string): { m: Method; lang: string } | null {
  const own = (M[l] ?? extra?.[l])?.[no];
  if (own) return { m: own, lang: l };
  const en = M.en[no];
  return en ? { m: en, lang: 'en' } : null;
}
// ---------- how many lessons a hadith gets (Marwan 22 Dec: "8 lessons on the same hadith for people who already know
// the language?") ----------
// One setting: the hadith's length (its drill lines) gives a band; the interface language gives the path through it.
// Arabic readers need no Words lesson (rare words are folded into Meaning) and memorise the whole hadith; others get a
// Words lesson and memorise the Arabic key phrase. The Boss (the unit review) closes every band and is counted here.
export type Stage = 'meet' | 'words' | 'meaning' | 'keep' | 'live' | 'connect';
/** one lesson: its stages in order; `part` = which part of the memorising (k of n) when it is split */
export interface PlanLesson { st: Stage[]; part?: [number, number] }
export type Band = 'short' | 'medium' | 'long';
const K = (k: number, n: number): PlanLesson => ({ st: ['keep'], part: [k, n] });
export const METHOD_PLAN: { len: { short: number; medium: number }; ar: Record<Band, PlanLesson[]>; other: Record<Band, PlanLesson[]> } = {
  /** drill lines: up to `short` = short, up to `medium` = medium, more = long */
  len: { short: 2, medium: 6 },
  // Arabic: short 3 · medium 5 · long 7 (with the Boss)
  ar: {
    short: [{ st: ['meet', 'meaning'] }, { st: ['keep', 'live', 'connect'] }],
    medium: [{ st: ['meet'] }, { st: ['meaning'] }, { st: ['keep'] }, { st: ['live', 'connect'] }],
    long: [{ st: ['meet'] }, { st: ['meaning'] }, K(1, 3), K(2, 3), K(3, 3), { st: ['live', 'connect'] }],
  },
  // other languages: short 4 · medium 6 · long 8 (with the Boss)
  other: {
    short: [{ st: ['meet'] }, { st: ['words', 'meaning'] }, { st: ['keep', 'live', 'connect'] }],
    medium: [{ st: ['meet'] }, { st: ['words'] }, { st: ['meaning'] }, { st: ['keep'] }, { st: ['live', 'connect'] }],
    long: [{ st: ['meet'] }, { st: ['words'] }, { st: ['meaning'] }, K(1, 2), K(2, 2), { st: ['live'] }, { st: ['connect'] }],
  },
};
export const bandOf = (drill: number): Band => (drill <= METHOD_PLAN.len.short ? 'short' : drill <= METHOD_PLAN.len.medium ? 'medium' : 'long');
/** A hadith's lessons before its Boss, for this reader. */
/** Most lessons a band allows, the Boss included (Marwan 22 Dec: Arabic readers need fewer). */
export const BAND_MAX: Record<'ar' | 'other', Record<Band, number>> = { ar: { short: 3, medium: 5, long: 7 }, other: { short: 4, medium: 6, long: 8 } };
/** Most new lines one lesson memorises (doc "From idea to screen": never overloading, Bukhari 68). */
export const NEW_LINES = 3;
/** A hadith's lessons before its Boss, for this reader. `memo` = the lines memorised (the whole hadith for Arabic
 *  readers, else its key phrase): the Keep lessons take at most three new lines each, and stages are joined so the
 *  band's lesson count holds. */
export function planOf(drill: number, arabic: boolean, memo = drill): PlanLesson[] {
  const band = bandOf(drill), base = METHOD_PLAN[arabic ? 'ar' : 'other'][band];
  const P = Math.max(1, Math.ceil(memo / NEW_LINES));
  const parts = Array.from({ length: P }, (_, k) => K(k + 1, P));
  const keeps = base.filter((l) => l.st.includes('keep')).length;
  if (band === 'short' || (P === keeps && base.every((l) => !l.part || l.part[1] === P))) return base;
  let plan: PlanLesson[] = arabic
    ? [...(P > 2 || band === 'medium' ? [{ st: ['meet', 'meaning'] as Stage[] }] : [{ st: ['meet'] as Stage[] }, { st: ['meaning'] as Stage[] }]), ...parts, { st: ['live', 'connect'] }]
    : [{ st: ['meet'] }, { st: ['words'] }, { st: ['meaning'] }, ...parts, { st: ['live'] }, { st: ['connect'] }];
  const max = BAND_MAX[arabic ? 'ar' : 'other'][band] - 1;
  // too many: join neighbours that teach (never two Keep parts), from the end of the plan
  const join = (a: Stage, b: Stage) => { const i = plan.findIndex((l, k) => l.st.includes(a) && plan[k + 1]?.st.includes(b)); if (i < 0) return false; plan = [...plan.slice(0, i), { st: [...plan[i].st, ...plan[i + 1].st] }, ...plan.slice(i + 2)]; return true; };
  if (plan.length > max) join('live', 'connect');
  if (plan.length > max) join('words', 'meaning');
  if (plan.length > max) join('meet', 'words');
  return plan;
}
/** Where lesson k sits on the unit's 28 path steps (the Boss is step 28): spread evenly, so the path's coins fill as before. */
export const planSteps = (n: number): number[] => Array.from({ length: n }, (_, k) => Math.round((k * 28) / n));

// ---------- the path's coins for a method hadith (Marwan 23 Dec: "didn't we agree on fewer lessons depending on the
// hadith? why does each unit have 7 or 8?") ----------
// The path draws one coin per lesson of the hadith's plan (then the Boss), not the generic 7 coins × 4 rounds. The plan
// needs the hadith's lines, so each lesson remembers its plan's length for this reader; before the first lesson the
// lengths below (the bundled hadiths 1-3, worked out by planOf) stand in.
const PLAN_KEY = 'coursePlanLen';
const PLAN_GUESS: Record<'ar' | 'other', Record<number, number>> = { ar: { 1: 4, 2: 6, 3: 2 }, other: { 1: 5, 2: 6, 3: 3 } };
export function rememberPlanLen(c: string, u: string, arabic: boolean, n: number) {
  try { const m = JSON.parse(localStorage.getItem(PLAN_KEY) || '{}') as Record<string, number>; const k = `${c}:${u}:${arabic ? 'ar' : 'o'}`; if (m[k] !== n) { m[k] = n; localStorage.setItem(PLAN_KEY, JSON.stringify(m)); } } catch { /* private mode */ }
}
/** The step each coin starts at, for a method unit (`h1`…) of An-Nawawi's Forty; null for any other unit. */
export function methodCoins(c: string, u: string, arabic: boolean): number[] | null {
  const no = Number(/^h(\d+)$/.exec(u)?.[1]) || 0;
  if (c !== 'arbain' || !hasMethod(no)) return null;
  let n = PLAN_GUESS[arabic ? 'ar' : 'other'][no] ?? 0;
  try { n = (JSON.parse(localStorage.getItem(PLAN_KEY) || '{}') as Record<string, number>)[`${c}:${u}:${arabic ? 'ar' : 'o'}`] ?? n; } catch { /* the guess */ }
  return n > 0 ? planSteps(n) : null;
}

// ---------- "Already know it by heart?" ----------
const KNOWN = 'courseKnown';
export function knownByHeart(c: string, u: string): boolean { try { return !!(JSON.parse(localStorage.getItem(KNOWN) || '{}') as Record<string, number>)[`${c}:${u}`]; } catch { return false; } }
export function setKnownByHeart(c: string, u: string) {
  try { const m = JSON.parse(localStorage.getItem(KNOWN) || '{}') as Record<string, number>; m[`${c}:${u}`] = Date.now(); localStorage.setItem(KNOWN, JSON.stringify(m)); } catch { /* private mode: the Keep lessons stay */ }
}
/** The step after lesson `step`: the next lesson of the plan (a passed "know it by heart" check skips the lessons that
 *  only memorise), else the Boss (28). */
export function planNext(step: number, plan: PlanLesson[], known: boolean): number {
  const steps = planSteps(plan.length);
  for (let k = 0; k < plan.length; k++) if (steps[k] > step && !(known && plan[k].st.every((x) => x === 'keep'))) return steps[k];
  return 28;
}
/** The lesson a path step opens (the last one at or before it). */
export const planAt = (step: number, plan: PlanLesson[]): number => { const s = planSteps(plan.length); let k = 0; while (k + 1 < s.length && s[k + 1] <= step) k++; return k; };

/** The hadiths taught with the method so far (An-Nawawi's numbers). */
export const METHOD_NOS = [1, 2, 3];
export const hasMethod = (no: number) => METHOD_NOS.includes(no);
