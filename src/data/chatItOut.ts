// Chat it out (Marwan 13 Dec): a friend from the cast texts the learner, the learner picks a reply, the friend reacts,
// then the hadith's own line shows with its source. A reflection: nothing is ever wrong, nothing counts towards accuracy,
// lamps, combos or the model; it stays in the lesson's time. Written in each language from the start (Arabic is the main
// one, light everyday Arabic, Marwan 13 Dec); the app's language picks the script, English where a language has none
// yet. Only the friend's and the learner's words are ours: the hadith line always comes from the data (hadithCards.ts
// keyLine), never from here. Scripts: /mnt/project-files/courses/chat-it-out-u1-3{-ar}.md
export interface ChatPick { t: string; /** applies the hadith */ good?: 1; /** the friend's reaction ('…' = typing) */ re: string[] }
export interface ChatScript { who: string; open: string[]; picks: ChatPick[] }

const T = '…';
const S: Record<string, Record<number, ChatScript[]>> = {
  en: {
    1: [
      { who: 'Karim', open: ['yo 👋', 'just posted the vid of me handing out food at the shelter', '2k views already 😅🔥', 'ngl that was kinda the main reason I went lol'], picks: [
        { t: 'MashaAllah you went! 🤍 maybe keep the next one just between you and Allah?', good: 1, re: ['…yeah. you’re right', 'felt kinda empty after anyway 😕', 'next time no camera. just me and Him 🤲'] },
        { t: '2k?? post more, go for 10k 😂', re: ['haha bet 😂', T, 'wait. if I did it for views… does it even count? 🤔'] },
        { t: 'who cares why, food is food 🤷', re: ['true it helps them', 'but what about me tho… 🤔'] }] },
      { who: 'Layla', open: ['ugh exams 😩', 'studying 6 hrs a day just so my parents stop comparing me to my cousin 🙄'], picks: [
        { t: 'what if you study for Allah too? learning so you can help people 🌱', good: 1, re: ['hm. never thought of it like that', 'same hours… but they’d count for so much more ✨'] },
        { t: 'same 😂 just beat the cousin', re: ['lol', 'tbh it’s draining. feels like it’s all for nothing 😮‍💨'] }] }],
    2: [
      { who: 'Auntie Huda', open: ['habibi 😅', 'you pray so fast these days', 'like someone’s waiting for you outside 🏃'], picks: [
        { t: 'you’re right auntie 🤍 I’ll slow down and remember Allah sees me', good: 1, re: ['that’s my favourite answer 🥹', 'try it tonight and tell me how it felt 🌙'] },
        { t: 'haha I’m busy, as long as it’s done 🙈', re: ['done isn’t the same as present, habibi 💛', 'try it once, slowly, tonight 🌙'] }] },
      { who: 'Karim', open: ['bro it’s 2am', 'found the answers to tmrw’s quiz online 👀', 'nobody would ever know'], picks: [
        { t: 'Allah would know though 🤍 close it, you got this', good: 1, re: ['…yeah. closing the tab.', 'wish me luck tmrw 🤞'] },
        { t: 'lol send them 😂', re: ['😬', T, 'nah actually… that felt wrong. even if no one sees'] }] }],
    3: [
      { who: 'Layla', open: ['hiii', 'my week is CRAZY 😵', 'thinking of just skipping Asr and Maghrib this week'], picks: [
        { t: 'let’s plan your week around the prayers instead 🕌📅 I’ll help', good: 1, re: ['omg yes 🥹', 'send me your planner trick'] },
        { t: 'yeah you’ll make it up somehow', re: ['hmm…', 'but prayer is one of the five things Islam stands on 😕', 'ok I’ll fit them in'] }] },
      { who: 'Karim', open: ['FIRST SALARY 🤑🤑', 'first thing I’m buying: new phone'], picks: [
        { t: 'MashaAllah!! 🎉 and don’t forget to learn about Zakah too 🤍', good: 1, re: ['wait yeah… I don’t even know how Zakah works', 'adding it to my list 📝'] },
        { t: 'get the pro max 😎', re: ['haha 😎', T, '…ok maybe I should learn about Zakah first 😅'] }] }],
  },
  ar: {
    1: [
      { who: 'كريم', open: ['هلا 👋', 'نزّلت الفيديو وأنا أوزّع أكل في الملجأ', 'صار عليه ألفين مشاهدة 😅🔥', 'بصراحة، هذا كان السبب الأساسي إني رحت 😂'], picks: [
        { t: 'ما شاء الله إنك رحت 🤍 بس المرة الجاية خلّيها بينك وبين الله؟', good: 1, re: ['…معك حق', 'حسّيت بفراغ بعدها أصلًا 😕', 'المرة الجاية بلا كاميرا. أنا وربي بس 🤲'] },
        { t: 'ألفين؟؟ نزّل أكثر، خلّيها عشرة آلاف 😂', re: ['هههه تمام 😂', T, 'لحظة. إذا سوّيتها عشان المشاهدات… هل تنحسب لي أصلًا؟ 🤔'] },
        { t: 'مو مهم ليش، المهم الأكل وصل 🤷', re: ['صح، استفادوا', 'بس أنا؟ وش لي منها… 🤔'] }] },
      { who: 'ليلى', open: ['يا ربي الامتحانات 😩', 'أدرس ست ساعات باليوم بس عشان أهلي يبطّلوا يقارنوني ببنت خالتي 🙄'], picks: [
        { t: 'وإذا درستِ لله كمان؟ تتعلمين عشان تنفعين الناس 🌱', good: 1, re: ['همم. ما فكرت فيها كذا', 'نفس الساعات… بس أجرها أكبر بكثير ✨'] },
        { t: 'نفسي 😂 المهم تغلبينها', re: ['ههه', 'بصراحة متعب. أحس كله على الفاضي 😮‍💨'] }] }],
    2: [
      { who: 'خالتي هدى', open: ['حبيبي 😅', 'صرت تصلي بسرعة هالأيام', 'كأن أحد ينتظرك برّا 🏃'], picks: [
        { t: 'معك حق يا خالتي 🤍 بتمهّل وأتذكر إن الله يشوفني', good: 1, re: ['هذا أحلى جواب 🥹', 'جرّبها الليلة وقل لي كيف حسّيت 🌙'] },
        { t: 'هههه مشغول، المهم صلّيت 🙈', re: ['إنك صلّيت غير إنك كنت حاضر فيها يا حبيبي 💛', 'جرّبها مرة على مهل، الليلة 🌙'] }] },
      { who: 'كريم', open: ['الساعة ٢ الفجر', 'لقيت أجوبة اختبار بكرة على النت 👀', 'ولا أحد بيدري'], picks: [
        { t: 'بس الله يدري 🤍 سكّرها، أنت قدّها', good: 1, re: ['…صح. سكّرت الصفحة', 'ادعُ لي بكرة 🤞'] },
        { t: 'ههه ارسلها 😂', re: ['😬', T, 'لا والله… حسّيتها غلط. حتى لو ما أحد شاف'] }] }],
    3: [
      { who: 'ليلى', open: ['هاي', 'أسبوعي مجنون 😵', 'أفكر أترك العصر والمغرب هالأسبوع'], picks: [
        { t: 'خلّينا نرتّب أسبوعك حول الصلوات بدلها 🕌📅 أنا أساعدك', good: 1, re: ['يا سلام 🥹', 'ارسلي لي طريقتك بالتخطيط'] },
        { t: 'عادي، تعوّضينها بعدين', re: ['همم…', 'بس الصلاة من الخمس اللي بُني عليها الإسلام 😕', 'خلاص، بدبّر لها وقت'] }] },
      { who: 'كريم', open: ['أول راتب 🤑🤑', 'أول شي بشتريه: جوال جديد'], picks: [
        { t: 'ما شاء الله!! 🎉 ولا تنسَ تتعلم عن الزكاة كمان 🤍', good: 1, re: ['لحظة صح… أنا ما أعرف كيف تنحسب الزكاة أصلًا', 'بحطها في قائمتي 📝'] },
        { t: 'خذ البرو ماكس 😎', re: ['هههه 😎', T, '…طيب يمكن أتعلم عن الزكاة أول 😅'] }] }],
  },
};

// Chats 3–4 of each hadith (Marwan 13 Dec: four per hadith; a redo shows one not met yet first)
const MORE: Record<string, Record<number, ChatScript[]>> = {
  en: {
    1: [
      { who: 'Omar', open: ['mum wants me to do the dishes 🙄', 'told her I’ll do it if I get 5 bucks 😏'], picks: [
        { t: 'do it for Allah and for mum 🤍 that reward’s way bigger than 5 bucks', good: 1, re: ['…ok fine 😅', 'doing them now. no charge 🧽✨'] },
        { t: 'smart deal 😂 make it 10', re: ['haha 😂', T, 'wait… then I only get the 5 bucks, right? 🤔'] }] },
      { who: 'Sara', open: ['they picked me to read Quran at the school assembly 🎤', 'but what if people think I’m showing off 😬', 'maybe I should say no'], picks: [
        { t: 'fix your intention and go 🤍 if it’s for Allah, what people think doesn’t matter', good: 1, re: ['you’re right', 'I’ll make it for Him and just read 🤲'] },
        { t: 'yeah just say no, less stress', re: ['hmm…', 'but then I miss the good too 😕', 'ok I’ll fix my intention and do it'] }] }],
    2: [
      { who: 'Sara', open: ['group project day 😴', 'teacher left the room and everyone’s on their phones', 'should I just chill too?'], picks: [
        { t: 'do your part properly 🤍 as if Allah sees you, because He does', good: 1, re: ['ok ok 😅', 'opening the slides now 💻'] },
        { t: 'chill, nobody’s checking 😎', re: ['true…', T, 'but I’d know. and so would Allah 😕 starting now'] }] },
      { who: 'Omar', open: ['I failed my swimming test 😭', 'why does everything bad happen to ME'], picks: [
        { t: 'Allah wrote it, and there’s good in it 🤍 practise and try again', good: 1, re: ['…yeah', 'next week again, in sha’ Allah 💪🏊'] },
        { t: 'that’s just bad luck bro', re: ['hmm', 'luck? or what Allah wrote… 🤔', 'ok I’ll try again'] }] }],
    3: [
      { who: 'Omar', open: ['Ramadan is in 2 months 😟', 'what if I can’t fast the whole day'], picks: [
        { t: 'let’s practise together before it comes 🤍 a few days at a time', good: 1, re: ['deal 🤝', 'you wake me up for suhoor 😅🌙'] },
        { t: 'it’s easy, don’t worry', re: ['easy for you 😅', 'can we practise together first?'] }] },
      { who: 'Layla', open: ['saw a post: “the shahada is just words, being a good person is what matters” 🤔', 'is that true?'], picks: [
        { t: 'the shahada is the first of the five Islam is built on 🤍 the words and living by them', good: 1, re: ['oh right, it’s the foundation', 'words + actions together ✨'] },
        { t: 'idk sounds nice', re: ['hmm', T, 'but the hadith starts with the shahada… let me look again 🤔'] }] }],
  },
  ar: {
    1: [
      { who: 'عمر', open: ['ماما تبيني أغسل الصحون 🙄', 'قلت لها أغسلها إذا عطيتيني خمسة 😏'], picks: [
        { t: 'اغسلها لله ولماما 🤍 أجرها أكبر بكثير من خمسة', good: 1, re: ['…طيب طيب 😅', 'أغسلها الحين. ببلاش 🧽✨'] },
        { t: 'صفقة حلوة 😂 خلّها عشرة', re: ['هههه 😂', T, 'لحظة… يعني ما لي إلا الخمسة؟ 🤔'] }] },
      { who: 'سارة', open: ['اختاروني أقرأ قرآن في طابور المدرسة 🎤', 'بس خايفة يقولون أبي أتفاخر 😬', 'يمكن أعتذر'], picks: [
        { t: 'صحّحي نيتك وروحي 🤍 إذا كانت لله، كلام الناس ما يهم', good: 1, re: ['معك حق', 'بخليها لله وأقرأ وبس 🤲'] },
        { t: 'إيه اعتذري، أريح لك', re: ['همم…', 'بس كذا يروح عليّ الأجر كمان 😕', 'خلاص، بصحّح نيتي وأقرأ'] }] }],
    2: [
      { who: 'سارة', open: ['يوم المشروع الجماعي 😴', 'المعلمة طلعت والكل على جواله', 'أريّح أنا كمان؟'], picks: [
        { t: 'سوّي جزءك صح 🤍 كأن الله يشوفك، لأنه فعلًا يشوفك', good: 1, re: ['طيب طيب 😅', 'فتحت الشرائح الحين 💻'] },
        { t: 'ريّحي، ما أحد بيشيك 😎', re: ['صح…', T, 'بس أنا بدري. والله يدري 😕 بدأت'] }] },
      { who: 'عمر', open: ['رسبت في اختبار السباحة 😭', 'ليش كل شي سيئ يصير لي أنا'], picks: [
        { t: 'الله كتبها، وفيها خير 🤍 تدرّب وجرّب مرة ثانية', good: 1, re: ['…صح', 'الأسبوع الجاي مرة ثانية إن شاء الله 💪🏊'] },
        { t: 'حظك سيئ وبس', re: ['همم', 'حظ؟ ولا اللي كتبه الله… 🤔', 'خلاص بجرّب مرة ثانية'] }] }],
    3: [
      { who: 'عمر', open: ['رمضان بعد شهرين 😟', 'وإذا ما قدرت أصوم اليوم كله؟'], picks: [
        { t: 'خلّنا نتدرّب سوا قبله 🤍 كم يوم كم يوم', good: 1, re: ['اتفقنا 🤝', 'أنت تصحّيني للسحور 😅🌙'] },
        { t: 'سهل، لا تشيل هم', re: ['سهل عليك أنت 😅', 'نتدرّب سوا أول؟'] }] },
      { who: 'ليلى', open: ['شفت بوست يقول: «الشهادة مجرد كلام، المهم تكون إنسان طيب» 🤔', 'صح هالكلام؟'], picks: [
        { t: 'الشهادة أول الخمس اللي بُني عليها الإسلام 🤍 كلام وعمل مع بعض', good: 1, re: ['آه صح، هي الأساس', 'الكلمة والعمل سوا ✨'] },
        { t: 'ما أدري، شكله حلو', re: ['همم', T, 'بس الحديث يبدأ بالشهادة… خلّيني أشوف مرة ثانية 🤔'] }] }],
  },
};
for (const [l, m] of Object.entries(MORE)) for (const [n, cs] of Object.entries(m)) (S[l][+n] ??= []).push(...cs);

/** The other languages' packs (chatL10n*.ts), loaded once a lesson in that language opens. */
const PACKS: Record<string, () => Promise<{ C: Record<string, import('./chatL10nA').Pack> }>> = {};
for (const l of ['ur', 'id', 'tr']) PACKS[l] = () => import('./chatL10nA');
for (const l of ['fr', 'es', 'de', 'pt', 'it', 'nl', 'ru']) PACKS[l] = () => import('./chatL10nB');
for (const l of ['bn', 'fa', 'ms', 'hi', 'sw', 'ha']) PACKS[l] = () => import('./chatL10nC');
for (const l of ['so', 'ps', 'uz', 'az', 'bs', 'sq']) PACKS[l] = () => import('./chatL10nD');
for (const l of ['ckb', 'ta', 'ml', 'zh', 'ja', 'ko']) PACKS[l] = () => import('./chatL10nE');
export async function loadChats(lang: string): Promise<void> {
  if (S[lang] || !PACKS[lang]) return;
  try {
    const m = await PACKS[lang](), pk = m.C[lang];
    if (!pk || S[lang]) return;
    S[lang] = Object.fromEntries(Object.entries(pk).map(([n, cs]) => [n, cs.map(([who, open, ps]) => ({ who, open, picks: ps.map(([t, g, re]) => (g ? { t, good: 1 as const, re } : { t, re })) }))]));
  } catch { /* offline before the chunk came: English this time */ }
}

/** The script for hadith `no` (An-Nawawi's number), its `v`th chat (rounds take turns), in the app's language. */
/** How many chats hadith `no` has (in `lang`, else English). */
export const chatCount = (no: number, lang: string) => (S[lang]?.[no] ?? S.en?.[no] ?? []).length;
export function chatScript(no: number, v: number, lang: string): { s: ChatScript; lang: string } | null {
  const l = S[lang]?.[no] ? lang : 'en';
  const list = S[l]?.[no];
  return list?.length ? { s: list[v % list.length], lang: l } : null;
}
