// Strings for Recite mode (src/ui/recite.ts, src/native/reciteBars.ts), loaded with it. English is the source; Arabic in
// this file, the other languages in the locale bundles (module `recite`).
import { fill, lang, tr } from './index';
import './late'; // the English strings outside the first page

const en = {
  'rc.btn': 'Recite',
  'rc.listening': 'Listening… recite from anywhere on the page',
  'rc.finding': 'Finding your place…',
  'rc.paused': 'Paused. Tap the microphone to go on.',
  'rc.stop': 'Stop reciting',
  'rc.mic': 'Listen',
  'rc.hide': 'Hide the text',
  'rc.show': 'Show the text',
  'rc.mistakes': '{n, plural, one {# mistake} other {# mistakes}}',
  'rc.noMistakes': 'No mistakes',
  'rc.tSkip': 'Missed words',
  'rc.tWrong': 'A different word',
  'rc.tExtra': 'An extra word',
  'rc.again': 'Say that again?',
  'rc.againSub': 'It was not clear. Say this ayah once more.',
  'rc.tryAgain': 'Try again',
  'rc.hearRight': 'Hear it right',
  'rc.more': 'More',
  'rc.youSaid': 'You said: {w}',
  'rc.mix': 'This is like {ref}',
  'rc.hist': '{n, plural, one {Also missed once this week} other {Also missed # times this week}}',
  'rc.right': 'Was this right?',
  'rc.good': 'Good catch',
  'rc.not': 'Not a mistake',
  'rc.thanks': 'Thanks! This helps Monaya listen better',
  'rc.whyQ': 'Why? (optional)',
  'rc.why.right': 'I said it right',
  'rc.why.qiraah': "Different qira'ah",
  'rc.why.noise': 'Noise or someone else',
  'rc.why.cut': 'It cut me off',
  'rc.askClip': "Keep a short recording of this ayah to help Monaya listen better? Only the ayah, with no name. You can turn it off in Settings.",
  'rc.askYes': 'Yes, help',
  'rc.askNo': 'No thanks',
  'rc.next': 'Next',
  'rc.close': 'Close',
  'rc.slower': "Let's go slower",
  'rc.slowerSub': 'Listen to this ayah, then say it again.',
  'rc.listenFirst': 'Listen first',
  'rc.done': "Masha'Allah!",
  'rc.doneSub': 'You recited {ref}',
  'rc.ayat': 'Ayat',
  'rc.accuracy': 'Accuracy',
  'rc.light': 'Light',
  'rc.fix': '{n, plural, one {Fix my # word} other {Fix my # words}}',
  'rc.continue': 'Continue',
  'rc.share': 'Share',
  'rc.shareText': 'I recited {ref} on Monaya: {acc}% right.',
  'rc.noMic': 'Recite needs the microphone.',
  'rc.noVoice': 'This phone cannot listen in Arabic yet.',
  'rc.level': 'Strictness',
  'rc.beginner': 'Beginner',
  'rc.standard': 'Standard',
  'rc.hafiz': 'Hafiz',
  'rc.levelSub': 'Beginner shows only clear mistakes; Hafiz catches the most.',
};
export type ReciteKey = keyof typeof en;

const ar: Partial<Record<ReciteKey, string>> = {
  'rc.btn': 'تسميع',
  'rc.listening': 'أستمع… اقرأ من أي مكان في الصفحة',
  'rc.finding': 'أبحث عن موضعك…',
  'rc.paused': 'متوقف. اضغط على الميكروفون لتكمل.',
  'rc.stop': 'إيقاف التسميع',
  'rc.mic': 'استمع',
  'rc.hide': 'إخفاء النص',
  'rc.show': 'إظهار النص',
  'rc.mistakes': '{n, plural, zero {لا أخطاء} one {خطأ واحد} two {خطآن} few {# أخطاء} many {# خطأً} other {# خطأ}}',
  'rc.noMistakes': 'لا أخطاء',
  'rc.tSkip': 'كلمات فاتتك',
  'rc.tWrong': 'كلمة مختلفة',
  'rc.tExtra': 'كلمة زائدة',
  'rc.again': 'أعِدها مرة أخرى؟',
  'rc.againSub': 'لم تكن واضحة. اقرأ هذه الآية مرة أخرى.',
  'rc.tryAgain': 'حاول مرة أخرى',
  'rc.hearRight': 'استمع إلى الصواب',
  'rc.more': 'المزيد',
  'rc.youSaid': 'قلتَ: {w}',
  'rc.mix': 'تشبه {ref}',
  'rc.hist': '{n, plural, zero {} one {فاتتك مرة هذا الأسبوع} two {فاتتك مرتين هذا الأسبوع} few {فاتتك # مرات هذا الأسبوع} many {فاتتك # مرة هذا الأسبوع} other {فاتتك # مرة هذا الأسبوع}}',
  'rc.right': 'هل كان هذا صحيحًا؟',
  'rc.good': 'ملاحظة صحيحة',
  'rc.not': 'ليس خطأً',
  'rc.thanks': 'شكرًا! هذا يساعد مناية على الاستماع بشكل أفضل',
  'rc.whyQ': 'لماذا؟ (اختياري)',
  'rc.why.right': 'قرأتها صحيحة',
  'rc.why.qiraah': 'قراءة أخرى',
  'rc.why.noise': 'ضجيج أو شخص آخر',
  'rc.why.cut': 'قاطعني',
  'rc.askClip': 'هل نحتفظ بتسجيل قصير لهذه الآية لمساعدة مناية على الاستماع بشكل أفضل؟ الآية فقط، بلا اسم. يمكنك إيقافه من الإعدادات.',
  'rc.askYes': 'نعم، أساعد',
  'rc.askNo': 'لا، شكرًا',
  'rc.next': 'التالي',
  'rc.close': 'إغلاق',
  'rc.slower': 'لنبطئ قليلًا',
  'rc.slowerSub': 'استمع إلى هذه الآية، ثم اقرأها مرة أخرى.',
  'rc.listenFirst': 'استمع أولًا',
  'rc.done': 'ما شاء الله!',
  'rc.doneSub': 'سمّعت {ref}',
  'rc.ayat': 'الآيات',
  'rc.accuracy': 'الدقة',
  'rc.light': 'النور',
  'rc.fix': '{n, plural, zero {أصلح كلماتي} one {أصلح كلمتي} two {أصلح كلمتيَّ} few {أصلح كلماتي الـ#} many {أصلح كلماتي الـ#} other {أصلح كلماتي الـ#}}',
  'rc.continue': 'متابعة',
  'rc.share': 'مشاركة',
  'rc.shareText': 'سمّعت {ref} على مناية: {acc}% صحيح.',
  'rc.noMic': 'التسميع يحتاج إلى الميكروفون.',
  'rc.noVoice': 'هذا الهاتف لا يستطيع الاستماع بالعربية بعد.',
  'rc.level': 'الدقة في التصحيح',
  'rc.beginner': 'مبتدئ',
  'rc.standard': 'عادي',
  'rc.hafiz': 'حافظ',
  'rc.levelSub': 'المبتدئ يُظهر الأخطاء الواضحة فقط، والحافظ يلتقط أكثرها.',
};

export function rct(key: ReciteKey, vars?: Record<string, string | number>): string {
  const s = (lang() === 'ar' ? ar[key] : tr('recite', key)) ?? en[key];
  const out = fill(s, vars);
  return vars && out.includes(', plural,') ? onePlural(out, vars) : out;
}
/** ICU plurals where the plural rules are not loaded (English: more.ts comes only with other languages): =N, one for
 *  1, else other (QA run 279: "{n, plural, one {# mistake} …}" showed as written). */
function onePlural(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+), plural,((?:[^{}]|\{[^{}]*\})*)\}/g, (m, k: string, body: string) => {
    if (!(k in vars)) return m;
    const n = Number(vars[k]), form = (f: string) => new RegExp(`(?:^|\\s)${f}\\s*\\{([^{}]*)\\}`).exec(body)?.[1];
    const f = form(`=${n}`) ?? form(n === 1 ? 'one' : 'other') ?? form('other');
    return f === undefined ? m : f.replace(/#/g, String(vars[k]));
  });
}
