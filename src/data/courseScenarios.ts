// Scenario choice (spec format 11): the lesson's friend from the cast is in an everyday moment and asks what to do; the
// learner picks, and the friend reacts (glad when the pick follows the hadith, thoughtful when not, never told off).
// Only the moment, the choices and the reactions are ours, written in each language from the start (Arabic the main one,
// light everyday Arabic, Marwan 13 Dec); the hadith itself is never reworded here (its title shows as the "why").
// opts[0] is the one that follows the hadith; the card shuffles them. English where a language has none yet.
export interface Scenario { s: string; opts: [string, string, string]; re: [string, string] }

const S: Record<string, Record<number, Scenario[]>> = {
  en: {
    1: [
      { s: 'I signed up to help clean the masjid on Saturday. Honestly? I mostly want the photo for my profile 😅',
        opts: ['Fix your intention: do it for Allah, and the photo won’t matter', 'Take lots of photos, that’s what counts', 'Don’t go at all until your intention is perfect'],
        re: ['Same work… but done for Allah it’s worth so much more 🤍', 'Hmm. Actions are by intentions. I’ll fix mine, and still go.'] },
      { s: 'I’m about to start my homework. Can studying ever count as worship?',
        opts: ['Yes, when you intend it for Allah: to learn and to help people', 'No, only prayer counts as worship', 'Only if someone sees you doing it'],
        re: ['So with the right intention, even my homework counts ✨', 'Wait… actions are by intentions. With a good one, it can count.'] }],
    2: [
      { s: 'When I pray alone I rush. When my parents are watching, I pray slowly.',
        opts: ['Pray as if you see Allah, because He always sees you', 'That’s fine, as long as you pray', 'Pray slowly only at the masjid'],
        re: ['He sees me all the time… I’ll pray slowly every time 🤲', 'Hmm. Worship Allah as if you see Him. He always sees me.'] },
      { s: 'I’m reading Quran, but my mind keeps drifting to my phone 📱',
        opts: ['Put the phone away and read as if you see Allah', 'Read faster so you finish sooner', 'Stop until you feel like reading'],
        re: ['Phone in the other room. Just me and the mushaf 🤍', 'You’re right to ask… I’ll read as if I see Him.'] }],
    3: [
      { s: 'Exams all week 😩 Maybe I’ll skip a few prayers and make them up later?',
        opts: ['Plan your study around the prayers: prayer is a pillar of Islam', 'Skip them, exams matter more right now', 'Pray only on the weekend'],
        re: ['Prayer first, study around it. Deal 🕌', 'Hmm. Prayer is one of the five things Islam is built on. I’ll keep it.'] },
      { s: 'Ramadan is coming and I’m worried I won’t manage the fasting.',
        opts: ['Start getting ready now and ask Allah to make it easy for you', 'Just skip it this year', 'Fast only on the easy days'],
        re: ['Getting ready starts today, in sha’ Allah 🌙', 'Hmm. Fasting Ramadan is one of the five. I’ll ask Allah to help me.'] }],
  },
  ar: {
    1: [
      { s: 'سجّلت أساعد في تنظيف المسجد يوم السبت. بصراحة؟ أكثر شي أبغى الصورة لحسابي 😅',
        opts: ['صحّح نيتك: خلّها لله، والصورة ما تهم', 'صوّر كثير، هذا اللي يهم', 'لا تروح أبدًا لين تصير نيتك كاملة'],
        re: ['نفس العمل… بس لله أجره أعظم بكثير 🤍', 'همم. الأعمال بالنيات. بصحّح نيتي وبروح.'] },
      { s: 'بديت أحل واجباتي. هل ممكن المذاكرة تكون عبادة؟',
        opts: ['أي، إذا نويتها لله: تتعلم وتنفع الناس', 'لا، العبادة صلاة بس', 'بس إذا أحد شافك'],
        re: ['يعني بالنية الصح، حتى واجباتي تنحسب ✨', 'لحظة… الأعمال بالنيات. بنية حلوة تنحسب.'] }],
    2: [
      { s: 'إذا صلّيت لحالي أستعجل. وإذا أهلي يشوفوني أصلي على مهل.',
        opts: ['صلِّ كأنك ترى الله، لأنه يراك دائمًا', 'عادي، المهم إنك تصلي', 'صلِّ على مهل في المسجد بس'],
        re: ['هو يشوفني كل وقت… بصلي على مهل كل مرة 🤲', 'همم. أن تعبد الله كأنك تراه. هو دايمًا يراني.'] },
      { s: 'أقرأ قرآن، بس بالي يروح للجوال كل شوي 📱',
        opts: ['حط الجوال بعيد واقرأ كأنك ترى الله', 'اقرأ أسرع عشان تخلص بدري', 'وقّف لين يجيك خاطر تقرأ'],
        re: ['الجوال في الغرفة الثانية. أنا والمصحف بس 🤍', 'زين إني سألت… بقرأ كأني أراه.'] }],
    3: [
      { s: 'عندي امتحانات طول الأسبوع 😩 يمكن أترك كم صلاة وأقضيها بعدين؟',
        opts: ['رتّب مذاكرتك حول الصلوات: الصلاة ركن من أركان الإسلام', 'اتركها، الامتحانات أهم الحين', 'صلِّ في الويكند بس'],
        re: ['الصلاة أول، والمذاكرة حولها. اتفقنا 🕌', 'همم. الصلاة من الخمس اللي بُني عليها الإسلام. بحافظ عليها.'] },
      { s: 'رمضان قرّب وخايف ما أقدر على الصيام.',
        opts: ['ابدأ تستعد من الحين واسأل الله ييسّره لك', 'اتركه هالسنة', 'صُم بس في الأيام السهلة'],
        re: ['الاستعداد يبدأ اليوم، إن شاء الله 🌙', 'همم. صيام رمضان من الخمس. بسأل الله يعينني.'] }],
  },
};

/** A scenario of hadith `no` (the v-th, in turn) in the app's language, English where it has none. */
export function scenarioOf(no: number, v: number, lang: string): { s: Scenario; lang: string } | null {
  const l = S[lang]?.[no]?.length ? lang : 'en', list = S[l]?.[no];
  return list?.length ? { s: list[((v % list.length) + list.length) % list.length], lang: l } : null;
}
