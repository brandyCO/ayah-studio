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

/** The script for hadith `no` (An-Nawawi's number), its `v`th chat (rounds take turns), in the app's language. */
/** How many chats hadith `no` has (in `lang`, else English). */
export const chatCount = (no: number, lang: string) => (S[lang]?.[no] ?? S.en?.[no] ?? []).length;
export function chatScript(no: number, v: number, lang: string): { s: ChatScript; lang: string } | null {
  const l = S[lang]?.[no] ? lang : 'en';
  const list = S[l]?.[no];
  return list?.length ? { s: list[v % list.length], lang: l } : null;
}
