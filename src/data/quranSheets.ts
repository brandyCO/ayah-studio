// Lesson sheets for "Understand the Quran" (Marwan 14 Dec 2026, worked examples doc "Understand the Quran: worked lesson
// examples"; Al-Fatiha first as the pilot). A sheet is what a passage's lessons are built from, beyond the ayah itself:
// each card of each lesson as data (its format, question, right answer, wrong options, a one-line why, graded or not).
// The Quran's words are never typed here: a word is a reference [surah, ayah, word] into our bundled text, and the
// builder (src/ui/quranSheet.ts) takes it from there, so every Arabic word shown is the text, letter for letter.
// Hadiths are referenced by their HadeethEnc id and shown in full from that source (src/data/hadith.ts).
// Meanings and the tafsir points follow Ibn Kathir (IK), al-Sa'di (S) and al-Muyassar (M), named on each card.
// Lines are written in English and Arabic; other languages show the English until translated (as courseMyths).
// Every sheet is flagged for a scholar's review before release (`review`).

export interface L2 { en: string; ar: string }
/** A word of the bundled text: surah, ayah, word (0-based, the display words without the ayah number). */
export type W = [number, number, number];
/** Ayat of one surah: surah, first ayah, last ayah. */
export type R = [number, number, number];
/** A sourced hadith (HadeethEnc id), shown in full in the learner's language with its Arabic. */
export interface Hd { id: number; src: L2 }

export type SheetCard =
  /** the ayat played, each word with its meaning (ungraded opener) */
  | { f: 'hear'; r: R }
  /** the core: one sentence a 10-year-old understands (shown after the first word cards) */
  | { f: 'core'; t: L2 }
  /** pick the meaning of a word (or a phrase of words) */
  | { f: 'mean'; w: W[]; right: L2; wrong: [L2, L2]; why: L2 }
  /** pick the picture (quranPics.ts ids; `act:` one of the course's action scenes) */
  | { f: 'pic'; w: W[]; ask?: L2; right: string; wrong: [string, string, string]; why: L2 }
  /** root family: which word shares this word's root (the words offered are not quotes: plain Arabic with a meaning) */
  | { f: 'root'; w: W; root: string; right: [string, L2]; wrong: [[string, L2], [string, L2]]; why: L2 }
  /** match words to meanings */
  | { f: 'match'; ws: [W, L2][]; why: L2 }
  /** tap the meaning in order (tiles in the learner's language, spare tiles that belong to none) */
  | { f: 'build'; a: [number, number]; tiles: L2[]; extra: L2[]; why: L2 }
  /** tap the ayah's own words in order (no lantern) */
  | { f: 'order'; a: [number, number]; why: L2 }
  /** gap by ear: the ayah plays, one word is missing */
  | { f: 'gap'; a: [number, number]; at: number; wrong: [W, W]; why: L2 }
  /** this or that: two answers, one right */
  | { f: 'tot'; q: L2; quote?: W[]; right: L2 | W; wrong: L2 | W; why: L2 }
  /** myth or fact, settled by an ayah or a hadith shown after the answer */
  | { f: 'myth'; c: L2; fact: boolean; by: { r: R } | { hd: Hd }; why: L2 }
  /** spot it: another place in the Quran (its page), tap the word */
  | { f: 'spot'; r: R; page: number; ask: L2; right: W; why: L2 }
  /** spot the ayah: which of the passage's ayat does this */
  | { f: 'which'; ask: L2; r: R; right: number; why: L2 }
  /** spell a word from its letters */
  | { f: 'spell'; w: W; why: L2 }
  /** a scenario with a friend from the cast: best, good, not this (gentle: no lantern) */
  | { f: 'scene'; who: 'yusuf' | 'noura' | 'karim' | 'layla'; s: L2; best: L2; good: L2; not: L2; re: [L2, L2] }
  /** recite to me (the phone follows the voice; where it cannot, first letters instead) */
  | { f: 'recite'; r: R; why?: L2 }
  /** first letters of each word, the words tapped in order */
  | { f: 'letters'; r: R }
  /** put the ayat's meanings in order */
  | { f: 'meanings'; r: R }
  /** go deeper: tafsir points, opened by a tap (ungraded) */
  | { f: 'deeper'; pts: L2[]; src: L2 }
  /** a sourced hadith shown in full (ungraded) */
  | { f: 'hadith'; hd: Hd; kicker: L2 }
  /** one small thing to try today (asked about the next day) */
  | { f: 'try'; t: L2 }
  /** one question to think about (no wrong answer) */
  | { f: 'reflect'; q: L2; opts: [L2, L2, L2] };

export interface SheetLesson { title: L2; r: R; cards: SheetCard[]; end: L2 }
export interface Sheet {
  review: 'needs scholar review' | 'reviewed';
  /** the passage: one surah's ayat */ r: R;
  /** the passage's standing (authentic), shown when the unit opens */ standing: Hd[];
  lessons: SheetLesson[];
  /** review cards (graded only) */ reviewCards: SheetCard[];
  /** the boss: no hints, one calm retry */ boss: SheetCard[];
  /** what the boss closes with */ close: Hd;
}

const IK: L2 = { en: 'Ibn Kathir', ar: 'ابن كثير' };
const S: L2 = { en: "al-Sa'di", ar: 'السعدي' };
const IKS: L2 = { en: "Ibn Kathir; al-Sa'di", ar: 'ابن كثير؛ السعدي' };
const MUSLIM395: Hd = { id: 65099, src: { en: 'Sahih Muslim 395', ar: 'صحيح مسلم ٣٩٥' } };

const FATIHA: Sheet = {
  review: 'needs scholar review',
  r: [1, 1, 7],
  standing: [
    { id: 10112, src: { en: 'Sahih al-Bukhari 4474', ar: 'صحيح البخاري ٤٤٧٤' } },
    { id: 5378, src: { en: 'Sahih al-Bukhari 756, Sahih Muslim 394', ar: 'صحيح البخاري ٧٥٦، صحيح مسلم ٣٩٤' } },
  ],
  lessons: [
    {
      title: { en: "All praise is Allah's", ar: 'الحمد كلّه لله' }, r: [1, 1, 2],
      cards: [
        { f: 'hear', r: [1, 1, 2] },
        { f: 'mean', w: [[1, 2, 0]], right: { en: 'All praise and thanks', ar: 'كلّ الثناء والشكر' }, wrong: [{ en: 'Peace', ar: 'السلام' }, { en: 'Forgiveness', ar: 'المغفرة' }],
          why: { en: 'Hamd is praising Allah for His perfect qualities and for His blessings (al-Muyassar).', ar: 'الحمد: الثناء على الله بصفاته الكاملة وبنعمه (التفسير الميسّر).' } },
        { f: 'mean', w: [[1, 2, 2]], right: { en: 'Lord: the One who creates, owns and takes care', ar: 'الربّ: الخالق المالك المدبّر' }, wrong: [{ en: 'King of one land', ar: 'ملكُ بلدٍ واحد' }, { en: 'Teacher', ar: 'المعلّم' }],
          why: { en: 'Rabb is the Owner who runs all things (Ibn Kathir), who made all creation and takes care of it (al-Muyassar).', ar: 'الربّ: المالك المتصرّف (ابن كثير)، المنشئ للخلق القائم بأمورهم المربّي لهم بنعمه (التفسير الميسّر).' } },
        { f: 'core', t: { en: 'All praise and thanks belong to Allah, who made everything and takes care of it.', ar: 'كلّ الحمد والشكر لله، الذي خلق كلّ شيء ويرعاه.' } },
        { f: 'pic', w: [[1, 2, 3]], right: 'worlds', wrong: ['house', 'tree', 'citymap'],
          why: { en: "Al-'alamin is everything other than Allah; each kind of creation is a world (Ibn Kathir).", ar: 'العالَمون كلّ ما سوى الله، وكلّ صنف من الخلق عالَم (ابن كثير).' } },
        { f: 'root', w: [1, 2, 0], root: 'ح م د', right: ['مُحَمَّد', { en: 'Muhammad', ar: 'محمّد' }], wrong: [['مَسۡجِد', { en: 'masjid', ar: 'مسجد' }], ['سَلَام', { en: 'peace', ar: 'سلام' }]],
          why: { en: 'Muhammad ﷺ means "the much-praised one", from ح م د.', ar: 'محمّد ﷺ معناه: كثير المحامد، من ح م د.' } },
        { f: 'root', w: [1, 2, 3], root: 'ع ل م', right: ['عِلۡم', { en: 'knowledge', ar: 'علم' }], wrong: [['عَمَل', { en: 'work', ar: 'عمل' }], ['قَلَم', { en: 'pen', ar: 'قلم' }]],
          why: { en: "'Alam and 'ilm share ع ل م: every created thing is a sign that points to its Maker (Ibn Kathir).", ar: 'العالَم والعِلم من ع ل م: كلّ مخلوق علامة تدلّ على خالقه (ابن كثير).' } },
        { f: 'match', ws: [[[1, 1, 0], { en: 'In the name', ar: 'باسم' }], [[1, 1, 1], { en: 'Allah', ar: 'الله' }], [[1, 1, 2], { en: 'the Most Gracious', ar: 'الرحمن' }], [[1, 1, 3], { en: 'the Most Merciful', ar: 'الرحيم' }]],
          why: { en: 'These four words are the whole Bismillah.', ar: 'هذه الكلمات الأربع هي البسملة كاملة.' } },
        { f: 'build', a: [1, 2], tiles: [{ en: 'All praise and thanks', ar: 'الحمد والشكر' }, { en: 'be to Allah', ar: 'لله' }, { en: 'the Lord', ar: 'ربّ' }, { en: 'of all the worlds', ar: 'العالَمين' }],
          extra: [{ en: 'the King', ar: 'الملك' }, { en: 'of mankind', ar: 'الناس' }],
          why: { en: 'The meaning follows the Arabic word by word.', ar: 'المعنى يتبع الكلمات واحدة واحدة.' } },
        { f: 'gap', a: [1, 2], at: 2, wrong: [[1, 4, 0], [114, 3, 0]], why: { en: "Rabb al-'alamin: Lord of all the worlds.", ar: 'ربّ العالمين: ربّ جميع الخلق.' } },
        { f: 'myth', c: { en: 'Al-Fatiha is recited in every rak‘ah of the prayer.', ar: 'الفاتحة تُقرأ في كلّ ركعة من الصلاة.' }, fact: true,
          by: { hd: { id: 5378, src: { en: 'Sahih al-Bukhari 756, Sahih Muslim 394', ar: 'صحيح البخاري ٧٥٦، صحيح مسلم ٣٩٤' } } },
          why: { en: 'There is no prayer without Al-Fatiha.', ar: 'لا صلاة بغير الفاتحة.' } },
        { f: 'spot', r: [114, 1, 1], page: 604, ask: { en: 'Tap the word that means "Lord".', ar: 'المس الكلمة التي معناها «ربّ».' }, right: [114, 1, 2],
          why: { en: 'The same word with بِ ("in") joined to it: "in the Lord of mankind".', ar: 'الكلمة نفسها وقد اتّصلت بها الباء: «بربّ الناس».' } },
        { f: 'recite', r: [1, 1, 2], why: { en: 'Missed words come back in later lessons.', ar: 'الكلمات التي فاتتك تعود في الدروس القادمة.' } },
        { f: 'deeper', src: IKS, pts: [
          { en: 'Hamd is wider than thanks in what it is for: Allah is praised for who He is and for what He gives. Thanks is for what He gives, and it is shown in words, deeds and the heart (Ibn Kathir).', ar: 'الحمد أعمّ من الشكر فيما يقع عليه: يُحمد الله على صفاته وعلى نعمه، والشكر على النعم، ويكون بالقول والعمل والنيّة (ابن كثير).' },
          { en: "Al-'alamin is everything besides Allah: people, jinn, animals, every world.", ar: 'العالَمون كلّ ما سوى الله: الإنس والجنّ والحيوان وكلّ عالَم.' },
          { en: 'His care is for all creation, with a special care for the believers: guiding them.', ar: 'تربيته عامّة لكلّ الخلق، وخاصّة بالمؤمنين: يهديهم ويوفّقهم.' }] },
        { f: 'try', t: { en: 'Say "Alhamdulillah" for three gifts you usually don\'t notice: water, your eyes, your home. Say "Bismillah" before you start things.', ar: 'قل «الحمد لله» على ثلاث نِعَم لا تنتبه لها عادة: الماء، وعينيك، وبيتك. وقل «بسم الله» قبل أن تبدأ أعمالك.' } },
      ],
      end: { en: 'You know 8 words of Al-Fatiha. Rabb means the One who made and cares for everything.', ar: 'عرفتَ ٨ كلمات من الفاتحة. الربّ: الذي خلق كلّ شيء ويرعاه.' },
    },
    {
      title: { en: 'Mercy, and the Day of repayment', ar: 'الرحمة، ويوم الجزاء' }, r: [1, 3, 4],
      cards: [
        { f: 'hear', r: [1, 3, 4] },
        { f: 'mean', w: [[1, 3, 0]], right: { en: 'The Most Gracious: His mercy covers everything', ar: 'الرحمن: الذي وسعت رحمته كلّ شيء' }, wrong: [{ en: 'The Most Strong', ar: 'القويّ' }, { en: 'The All-Hearing', ar: 'السميع' }],
          why: { en: 'Ar-Rahman: His mercy covers all creation (al-Muyassar).', ar: 'الرحمن: ذو الرحمة العامّة التي وسعت جميع الخلق (التفسير الميسّر).' } },
        { f: 'tot', q: { en: 'Which name is used only for Allah?', ar: 'أيّ الاسمين لا يُسمّى به إلا الله؟' }, right: [1, 3, 0], wrong: [1, 3, 1],
          why: { en: 'No one but Allah is called Ar-Rahman (Ibn Kathir). The Quran calls the Prophet ﷺ "rahim" to the believers (9:128).', ar: 'لا يُسمّى أحدٌ الرحمنَ غيرُ الله (ابن كثير). ووصف القرآن النبيّ ﷺ بأنّه بالمؤمنين رحيم (التوبة ١٢٨).' } },
        { f: 'root', w: [1, 3, 0], root: 'ر ح م', right: ['رَحِم', { en: 'family ties', ar: 'صلة القرابة' }], wrong: [['رِيح', { en: 'wind', ar: 'ريح' }], ['رِحۡلَة', { en: 'journey', ar: 'رحلة' }]],
          why: { en: 'The family tie (rahim) takes its name from Ar-Rahman (Sahih al-Bukhari 5988): mercy and family share one root.', ar: 'الرَّحِم مشتقّة من اسم الرحمن (صحيح البخاري ٥٩٨٨): فالرحمة وصلة القرابة من أصل واحد.' } },
        { f: 'core', t: { en: "Allah's mercy is huge and never stops. He alone owns the Day when everyone gets what they did.", ar: 'رحمة الله واسعة لا تنقطع، وهو وحده مالك اليوم الذي يُجزى فيه كلّ أحد بعمله.' } },
        { f: 'mean', w: [[1, 4, 0]], right: { en: 'Master, Owner', ar: 'المالك' }, wrong: [{ en: 'Messenger', ar: 'الرسول' }, { en: 'Guide', ar: 'الدليل' }],
          why: { en: 'Maalik: the One who owns, commands, rewards and punishes (al-Sa‘di).', ar: 'المالك: من له الملك، يأمر وينهى ويثيب ويعاقب (السعدي).' } },
        { f: 'tot', q: { en: 'Here, ٱلدِّينِ means…', ar: 'معنى «الدين» هنا…' }, quote: [[1, 4, 0], [1, 4, 1], [1, 4, 2]], right: { en: 'Repayment, judgment', ar: 'الجزاء والحساب' }, wrong: { en: 'The religion', ar: 'الإسلام والملّة' },
          why: { en: 'Here din means the Day of Reckoning and repayment (Ibn Kathir, from Ibn Abbas). In 109:6 the same word means religion.', ar: 'الدين هنا: الحساب والجزاء (ابن كثير عن ابن عباس). وفي «لكم دينكم» معناه الملّة.' } },
        { f: 'match', ws: [[[1, 3, 0], { en: 'the Most Gracious', ar: 'واسع الرحمة' }], [[1, 3, 1], { en: 'the Most Merciful', ar: 'الرحيم بعباده' }], [[1, 4, 0], { en: 'Master', ar: 'المالك' }], [[1, 4, 1], { en: 'Day', ar: 'يوم' }]],
          why: { en: 'The four key words of these two ayat.', ar: 'الكلمات الأربع المهمّة في هاتين الآيتين.' } },
        { f: 'gap', a: [1, 4], at: 1, wrong: [[1, 2, 2], [114, 1, 3]], why: { en: 'Master of the Day of Judgment.', ar: 'مالك يوم الحساب والجزاء.' } },
        { f: 'order', a: [1, 4], why: { en: 'Three words: Master of the Day of Judgment.', ar: 'ثلاث كلمات: مالك يوم الدين.' } },
        { f: 'spot', r: [55, 1, 2], page: 531, ask: { en: 'Surah Ar-Rahman opens with this name. Tap it.', ar: 'سورة الرحمن تبدأ بهذا الاسم. المسه.' }, right: [55, 1, 0],
          why: { en: 'A whole surah is named after His mercy.', ar: 'سورة كاملة سُمّيت باسمه الرحمن.' } },
        { f: 'myth', c: { en: "Allah's mercy is only for good people.", ar: 'رحمة الله للصالحين فقط.' }, fact: false, by: { r: [7, 156, 156] },
          why: { en: 'His mercy covers everything and every living being; its fullest share is written for those who fear Him and follow His messengers (al-Sa‘di).', ar: 'رحمته وسعت كلّ شيء وعمّت كلّ حيّ، وكتبها كاملةً للمتّقين المتّبعين لرسله، ولغيرهم نصيب منها (السعدي).' } },
        { f: 'recite', r: [1, 1, 4], why: { en: "Lesson 1's ayat come back so the surah grows.", ar: 'تعود آيات الدرس الأول لتكبر السورة معك.' } },
        { f: 'deeper', src: IKS, pts: [
          { en: 'Mercy and the Day of Judgment come side by side, so the heart holds hope and fear together (Ibn Kathir, from al-Qurtubi).', ar: 'جاءت الرحمة إلى جانب ذكر يوم الدين، ليجتمع في القلب الرجاء والخوف (ابن كثير عن القرطبي).' },
          { en: 'He owns every day, but on that Day no one else claims anything: "To whom belongs the dominion today? To Allah" (40:16).', ar: 'هو مالك كلّ الأيام، لكن في ذلك اليوم لا يدّعي أحد شيئًا: ﴿لِّمَنِ ٱلۡمُلۡكُ ٱلۡيَوۡمَۖ لِلَّهِ ٱلۡوَٰحِدِ ٱلۡقَهَّارِ﴾ (غافر ١٦).' },
          { en: 'Hafs reads مَٰلِكِ (Owner); another authentic reading is مَلِكِ (King). Both are true of Allah.', ar: 'قرأ حفص «مالك»، وفي قراءة صحيحة أخرى «ملِك»، وكلاهما حقّ لله.' }] },
        { f: 'reflect', q: { en: 'Allah put His mercy just before the Day of Judgment. What does that tell you?', ar: 'ذكر الله رحمته قبل يوم الدين مباشرة. ماذا يعلّمك ذلك؟' },
          opts: [{ en: 'To hope in His mercy and still be careful', ar: 'أن أرجو رحمته وأحذر في الوقت نفسه' }, { en: 'That He wants to forgive', ar: 'أنّه يحبّ أن يغفر' }, { en: 'To come back to Him whenever I slip', ar: 'أن أرجع إليه كلّما أخطأت' }] },
      ],
      end: { en: 'Ar-Rahman is a name only for Allah, and here din means repayment.', ar: 'الرحمن اسم لا يُسمّى به إلا الله، والدين هنا: الجزاء.' },
    },
    {
      title: { en: 'Only You', ar: 'إيّاك وحدك' }, r: [1, 5, 5],
      cards: [
        { f: 'hear', r: [1, 5, 5] },
        { f: 'mean', w: [[1, 5, 1]], right: { en: 'We worship', ar: 'نعبد' }, wrong: [{ en: 'We read', ar: 'نقرأ' }, { en: 'We know', ar: 'نعلم' }],
          why: { en: "From 'ibadah: worship.", ar: 'من العبادة.' } },
        { f: 'mean', w: [[1, 5, 3]], right: { en: 'We ask for help', ar: 'نطلب العون' }, wrong: [{ en: 'We thank', ar: 'نشكر' }, { en: 'We wait', ar: 'ننتظر' }],
          why: { en: "From 'awn: help.", ar: 'من العون: المساعدة.' } },
        { f: 'core', t: { en: 'We worship only You, and we ask only You for help.', ar: 'لا نعبد إلا إيّاك، ولا نستعين إلا بك.' } },
        { f: 'tot', q: { en: 'Why does إِيَّاكَ come first in the sentence?', ar: 'لماذا جاءت «إيّاك» في أوّل الجملة؟' }, right: { en: 'It means "only You, no one else"', ar: 'لتعني: أنت وحدك، لا غيرك' }, wrong: { en: 'It just sounds nicer', ar: 'لأنّها أجمل في السمع فقط' },
          why: { en: 'Putting "You" first means "only You" (Ibn Kathir; al-Sa‘di).', ar: 'تقديم «إيّاك» يفيد الحصر: لا نعبد غيرك (ابن كثير، السعدي).' } },
        { f: 'root', w: [1, 5, 1], root: 'ع ب د', right: ['عَبۡدُ ٱللَّهِ', { en: 'Abdullah', ar: 'عبد الله' }], wrong: [['عِيد', { en: 'Eid', ar: 'عيد' }], ['بَعِيد', { en: 'far', ar: 'بعيد' }]],
          why: { en: 'Abdullah means "servant of Allah".', ar: 'عبد الله: معناه المتذلّل لله بالعبادة.' } },
        { f: 'root', w: [1, 5, 3], root: 'ع و ن', right: ['تَعَاوُن', { en: 'helping each other', ar: 'التعاون' }], wrong: [['عَيۡن', { en: 'eye', ar: 'عين' }], ['عِنَب', { en: 'grapes', ar: 'عنب' }]],
          why: { en: '"Help one another in goodness" (5:2) uses the same root.', ar: '﴿وَتَعَاوَنُواْ عَلَى ٱلۡبِرِّ وَٱلتَّقۡوَىٰۖ﴾ (المائدة ٢) من الأصل نفسه.' } },
        { f: 'pic', w: [[1, 5, 3]], ask: { en: 'Which picture shows asking Allah for help?', ar: 'أيّ صورة تُظهر طلب العون من الله؟' }, right: 'act:dua', wrong: ['act:quran', 'act:sleep-right', 'act:eat-right'],
          why: { en: 'We ask Allah for help first.', ar: 'نطلب العون من الله أوّلًا.' } },
        { f: 'match', ws: [[[1, 5, 0], { en: 'You alone', ar: 'إيّاك وحدك' }], [[1, 5, 1], { en: 'we worship', ar: 'نعبد' }], [[1, 5, 3], { en: 'we ask for help', ar: 'نستعين' }]],
          why: { en: 'The whole ayah, word by word.', ar: 'الآية كلّها، كلمة كلمة.' } },
        { f: 'gap', a: [1, 5], at: 3, wrong: [[1, 5, 1], [1, 6, 0]], why: { en: 'Worship first, then we ask for help.', ar: 'العبادة أوّلًا، ثمّ الاستعانة.' } },
        { f: 'spell', w: [1, 5, 1], why: { en: 'The root ع ب د, with ن for "we".', ar: 'الأصل ع ب د، والنون للجماعة: «نحن».' } },
        { f: 'scene', who: 'yusuf', s: { en: 'I have a hard exam tomorrow. What should I do?', ar: 'عندي امتحان صعب غدًا. ماذا أفعل؟' },
          best: { en: 'Make du‘a and study hard', ar: 'ادعُ الله واجتهد في المذاكرة' }, good: { en: 'Study hard', ar: 'اجتهد في المذاكرة' }, not: { en: 'Only make du‘a and don\'t study', ar: 'ادعُ فقط ولا تذاكر' },
          re: [{ en: 'Yes! Ask Allah for help and do my part. Bismillah!', ar: 'نعم! أستعين بالله وأعمل ما عليّ. بسم الله!' }, { en: 'Asking Allah’s help goes together with doing what I can.', ar: 'الاستعانة بالله تكون مع بذل ما أستطيع.' }] },
        { f: 'recite', r: [1, 1, 5] },
        { f: 'hadith', hd: MUSLIM395, kicker: { en: 'Allah answers you', ar: 'الله يجيبك' } },
        { f: 'deeper', src: { en: "Ibn Kathir; al-Sa'di; Sahih Muslim 395", ar: 'ابن كثير؛ السعدي؛ صحيح مسلم ٣٩٥' }, pts: [
          { en: "Worship comes before asking for help: Allah's right first.", ar: 'قُدّمت العبادة على الاستعانة: حقّ الله أوّلًا.' },
          { en: 'Worship is everything Allah loves, said or done, outward or inward.', ar: 'العبادة اسم جامع لكلّ ما يحبّه الله من الأقوال والأعمال الظاهرة والباطنة.' },
          { en: 'When we say this ayah in prayer, Allah answers that it is between Him and His servant, and His servant shall have what he asked (Muslim 395).', ar: 'إذا قلنا هذه الآية في الصلاة، قال الله: هذا بيني وبين عبدي، ولعبدي ما سأل (مسلم ٣٩٥).' }] },
        { f: 'try', t: { en: 'Before something hard today, say "Ya Allah, help me", then do your best.', ar: 'قبل أمرٍ صعب اليوم، قل: «يا الله أعنّي»، ثمّ ابذل جهدك.' } },
      ],
      end: { en: "Iyyaka means 'only You'. You now know the heart of Al-Fatiha.", ar: '«إيّاك» معناها: أنت وحدك. عرفتَ الآن قلب الفاتحة.' },
    },
    {
      title: { en: 'Guide us', ar: 'اهدنا' }, r: [1, 6, 7],
      cards: [
        { f: 'hear', r: [1, 6, 7] },
        { f: 'mean', w: [[1, 6, 0]], right: { en: 'Guide us', ar: 'دُلّنا وثبّتنا' }, wrong: [{ en: 'Forgive us', ar: 'اغفر لنا' }, { en: 'Feed us', ar: 'أطعمنا' }],
          why: { en: 'Our first request in the whole Quran is guidance.', ar: 'أوّل دعاء في المصحف هو طلب الهداية.' } },
        { f: 'pic', w: [[1, 6, 1], [1, 6, 2]], right: 'road', wrong: ['maze', 'deadend', 'winding'],
          why: { en: 'As-sirat al-mustaqim is the clear road with no bends (Ibn Kathir, from al-Tabari).', ar: 'الصراط المستقيم: الطريق الواضح الذي لا اعوجاج فيه (ابن كثير عن الطبري).' } },
        { f: 'core', t: { en: 'We ask Allah to keep us on the straight path of the people He blessed, not the path of those who left the truth.', ar: 'نسأل الله أن يثبّتنا على الطريق المستقيم، طريق الذين أنعم عليهم، لا طريق من تركوا الحقّ.' } },
        { f: 'root', w: [1, 6, 2], root: 'ق و م', right: ['قَامَ', { en: 'he stood up', ar: 'وقف' }], wrong: [['قَمَر', { en: 'moon', ar: 'قمر' }], ['قَلَم', { en: 'pen', ar: 'قلم' }]],
          why: { en: "Something that stands upright is straight. You'll meet this root again in Ayat al-Kursi (ٱلۡقَيُّومُ).", ar: 'القائم المنتصب مستقيم. وستلقى هذا الأصل في آية الكرسي: «القيّوم».' } },
        { f: 'mean', w: [[1, 7, 2], [1, 7, 3]], right: { en: 'You blessed them', ar: 'أنعمتَ عليهم بالهداية' }, wrong: [{ en: 'You were angry with them', ar: 'غضبتَ عليهم' }, { en: 'You tested them', ar: 'ابتليتَهم' }],
          why: { en: "From ni'mah: a blessing.", ar: 'من النعمة.' } },
        { f: 'tot', q: { en: 'ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ are those who…', ar: '«المغضوب عليهم» هم الذين…' }, right: { en: 'knew the truth and did not follow it', ar: 'عرفوا الحقّ ولم يعملوا به' }, wrong: { en: 'never heard the truth', ar: 'لم يسمعوا بالحقّ قطّ' },
          why: { en: 'They knew and left it; ٱلضَّآلِّينَ lost the way without knowledge (al-Sa‘di, Ibn Kathir).', ar: 'عرفوا الحقّ وتركوه، و«الضالّون» تركوه عن جهل (السعدي، ابن كثير).' } },
        { f: 'match', ws: [[[1, 6, 0], { en: 'Guide us', ar: 'اهدنا' }], [[1, 7, 0], { en: 'path', ar: 'طريق' }], [[1, 7, 2], { en: 'You blessed', ar: 'أنعمتَ' }], [[1, 7, 8], { en: 'those who go astray', ar: 'التائهون عن الحقّ' }]],
          why: { en: 'Four key words of the last two ayat.', ar: 'أربع كلمات مهمّة من الآيتين الأخيرتين.' } },
        { f: 'build', a: [1, 6], tiles: [{ en: 'Guide us', ar: 'اهدنا' }, { en: 'to the path', ar: 'إلى الطريق' }, { en: 'the straight', ar: 'المستقيم' }], extra: [{ en: 'of mankind', ar: 'الناس' }],
          why: { en: 'Three words, three tiles.', ar: 'ثلاث كلمات، ثلاث قطع.' } },
        { f: 'gap', a: [1, 7], at: 8, wrong: [[114, 1, 3], [1, 2, 3]], why: { en: 'Al-Fatiha ends by asking to be kept from both wrong paths.', ar: 'تُختم الفاتحة بسؤال النجاة من الطريقين الخاطئين.' } },
        { f: 'myth', c: { en: '"Ameen" is the last word of Al-Fatiha.', ar: '«آمين» آخر كلمة في سورة الفاتحة.' }, fact: false, by: { r: [1, 7, 7] },
          why: { en: 'Ameen means "O Allah, answer" and is Sunnah after Al-Fatiha (Ibn Kathir). It is not one of its seven ayat: the surah ends at ٱلضَّآلِّينَ.', ar: '«آمين» معناها: اللهمّ استجب، ويُسنّ قولها بعد الفاتحة (ابن كثير)، وليست من آياتها السبع: تنتهي السورة عند «الضالّين».' } },
        { f: 'spot', r: [36, 61, 61], page: 444, ask: { en: 'Tap the word that means "path".', ar: 'المس الكلمة التي معناها «طريق».' }, right: [36, 61, 3],
          why: { en: '"Worship Me: this is a straight path." Worship and the straight path come together here too, as in Al-Fatiha.', ar: '«اعبدوني، هذا صراط مستقيم»: العبادة والصراط المستقيم معًا هنا أيضًا، كما في الفاتحة.' } },
        { f: 'recite', r: [1, 1, 7], why: { en: 'Your first whole surah with its meaning.', ar: 'أوّل سورة كاملة تحفظها بمعناها.' } },
        { f: 'deeper', src: IKS, pts: [
          { en: 'A guided Muslim still asks for guidance in every rak‘ah: to stay firm on it and grow in it.', ar: 'المسلم المهتدي يسأل الهداية في كلّ ركعة: الثبات عليها والزيادة منها.' },
          { en: 'The blessed ones are named in 4:69: the prophets, the truthful, the martyrs and the righteous.', ar: 'الذين أنعم الله عليهم مذكورون في سورة النساء (٦٩): النبيّون والصدّيقون والشهداء والصالحون.' }] },
        { f: 'reflect', q: { en: 'You ask for the straight path at least 17 times a day. What would it look like in your day today?', ar: 'تسأل الله الصراط المستقيم ١٧ مرّة في اليوم على الأقل. كيف يبدو ذلك في يومك اليوم؟' },
          opts: [{ en: 'Praying on time', ar: 'أن أصلّي في الوقت' }, { en: 'Being honest in what I say', ar: 'أن أصدق في كلامي' }, { en: 'Being kind at home', ar: 'أن أُحسن إلى أهلي' }] },
      ],
      end: { en: 'You understand all seven ayat of Al-Fatiha.', ar: 'فهمتَ آيات الفاتحة السبع كلّها.' },
    },
  ],
  reviewCards: [
    { f: 'match', ws: [[[1, 2, 2], { en: 'Lord', ar: 'ربّ' }], [[1, 4, 1], { en: 'Day', ar: 'يوم' }], [[1, 5, 1], { en: 'we worship', ar: 'نعبد' }], [[1, 6, 0], { en: 'guide us', ar: 'اهدنا' }]], why: { en: 'Mixed from all four lessons.', ar: 'من الدروس الأربعة.' } },
    { f: 'match', ws: [[[1, 2, 0], { en: 'All praise', ar: 'الحمد' }], [[1, 4, 0], { en: 'Master', ar: 'المالك' }], [[1, 7, 0], { en: 'path', ar: 'طريق' }], [[1, 5, 3], { en: 'we ask for help', ar: 'نستعين' }]], why: { en: 'Mixed from all four lessons.', ar: 'من الدروس الأربعة.' } },
    { f: 'gap', a: [1, 3], at: 1, wrong: [[1, 4, 2], [114, 1, 3]], why: { en: 'Ar-Rahman, ar-Rahim: two names of mercy together.', ar: 'الرحمن الرحيم: اسمان من الرحمة معًا.' } },
    { f: 'root', w: [1, 3, 0], root: 'ر ح م', right: ['رَحِم', { en: 'family ties', ar: 'صلة القرابة' }], wrong: [['بَعِيد', { en: 'far', ar: 'بعيد' }], ['قَمَر', { en: 'moon', ar: 'قمر' }]],
      why: { en: 'Shared letters in the same order, with the same core meaning.', ar: 'الحروف نفسها بالترتيب نفسه، والمعنى الأصلي واحد.' } },
    { f: 'tot', q: { en: 'At which ayah does Allah answer: "This is between Me and My servant"?', ar: 'عند أيّ آية يقول الله: «هذا بيني وبين عبدي»؟' }, right: [1, 5, 0], wrong: [1, 2, 0], why: { en: 'Sahih Muslim 395.', ar: 'صحيح مسلم ٣٩٥.' } },
    { f: 'order', a: [1, 5], why: { en: 'Worship, then help: only You, both times.', ar: 'العبادة ثمّ الاستعانة، و«إيّاك» في الموضعين.' } },
    { f: 'which', ask: { en: 'Tap the ayah that means "Guide us to the straight path".', ar: 'المس الآية التي معناها «دُلّنا على الطريق المستقيم».' }, r: [1, 1, 7], right: 6, why: { en: 'Ayah 6: ٱهۡدِنَا.', ar: 'الآية السادسة: «اهدنا».' } },
    { f: 'pic', w: [[1, 6, 1], [1, 6, 2]], right: 'road', wrong: ['maze', 'deadend', 'winding'], why: { en: 'A clear, straight road with no bends.', ar: 'طريق واضح مستقيم لا اعوجاج فيه.' } },
    { f: 'myth', c: { en: "Allah's mercy is only for good people.", ar: 'رحمة الله للصالحين فقط.' }, fact: false, by: { r: [7, 156, 156] }, why: { en: '"My mercy encompasses all things."', ar: '﴿وَرَحۡمَتِي وَسِعَتۡ كُلَّ شَيۡءٖۚ﴾' } },
    { f: 'letters', r: [1, 1, 4] },
    { f: 'letters', r: [1, 5, 7] },
  ],
  boss: [
    { f: 'recite', r: [1, 1, 4] },
    { f: 'recite', r: [1, 5, 7] },
    { f: 'meanings', r: [1, 1, 7] },
    { f: 'which', ask: { en: 'Tap the ayah that is a du‘a.', ar: 'المس الآية التي هي دعاء.' }, r: [1, 1, 7], right: 6, why: { en: 'Guide us: the du‘a at the heart of Al-Fatiha.', ar: '«اهدنا»: الدعاء في الفاتحة.' } },
    { f: 'which', ask: { en: 'Tap the ayah about the Day of Judgment.', ar: 'المس الآية التي تذكر يوم الحساب.' }, r: [1, 1, 7], right: 4, why: { en: 'Maliki yawmid-din: Master of the Day of Judgment.', ar: '«مالك يوم الدين».' } },
    { f: 'scene', who: 'karim', s: { en: 'Why do we read the same surah in every prayer?', ar: 'لماذا نقرأ السورة نفسها في كلّ صلاة؟' },
      best: { en: 'It is a conversation with Allah: we praise Him, ask for guidance, and He answers (Muslim 395).', ar: 'هي مناجاة مع الله: نحمده ونسأله الهداية، وهو يجيب (مسلم ٣٩٥).' },
      good: { en: 'Because it is the greatest surah.', ar: 'لأنّها أعظم سورة.' }, not: { en: 'So the prayer is longer.', ar: 'لتطول الصلاة.' },
      re: [{ en: 'A conversation with Allah… I will read it slowly now.', ar: 'مناجاة مع الله… سأقرؤها بتمهّل من الآن.' }, { en: 'There is more: Allah answers each part as we say it.', ar: 'وأكثر من ذلك: الله يجيب كلّ جزء منها حين نقوله.' }] },
    { f: 'try', t: { en: 'Real-life boss: in one prayer today, read Al-Fatiha slowly, thinking of each meaning.', ar: 'التحدّي الحقيقي: في صلاة واحدة اليوم، اقرأ الفاتحة بتمهّل وتدبّر كلّ معنى.' } },
  ],
  close: { id: 5775, src: { en: 'Sahih Muslim 806', ar: 'صحيح مسلم ٨٠٦' } },
};

const SHEETS: Record<string, Sheet> = { 'understand:u1': FATIHA };
/** The sheet of a course unit, when there is one (Al-Fatiha, the pilot). */
export const sheetFor = (c: string, u: string): Sheet | null => SHEETS[`${c}:${u}`] ?? null;
/** A sheet line in `lang`: its own where written, else English. */
export const say2 = (x: L2, lang: string): string => (lang === 'ar' ? x.ar : x.en);
