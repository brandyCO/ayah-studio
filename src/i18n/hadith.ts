// Strings for the hadith page, My hadiths, Hadith of the day and the hadith in prayer reminders (owner request
// 2026-11-28). English is the source; Arabic here, the other languages in the locale bundles (module `hadith`).
import { fill, lang, tr } from './index';

const en = {
  'hd.title': 'Hadith',
  'hd.mine': 'My hadiths',
  'hd.ofDay': 'Hadith of the day',
  'hd.ofDaySub': 'A new authentic hadith for you each day',
  'hd.save': 'Save',
  'hd.saved': 'Saved',
  'hd.savedToast': 'Saved to My hadiths',
  'hd.share': 'Share',
  'hd.copy': 'Copy',
  'hd.copied': 'Copied',
  'hd.explain': 'Explanation',
  'hd.lessons': 'Lessons from this hadith',
  'hd.arabic': 'The Arabic original',
  'hd.grade': 'Grade: {g}',
  'hd.credit': 'From HadeethEnc.com, the Encyclopedia of Translated Prophetic Hadiths, where scholars grade each hadith and its translations.',
  'hd.readMore': 'Read it on HadeethEnc.com',
  'hd.offline': 'The explanation shows once you are online.',
  'hd.none': 'Tap Save on a hadith and it is kept here.',
  'hd.failed': 'The hadiths could not be loaded. Check your connection and try again.',
  'hd.open': 'Read',
  'hd.inNotes': 'A hadith with each reminder',
  'hd.notesHelp': 'Each prayer reminder carries an authentic hadith of the Prophet ﷺ, a different one each time. Tap it to read the explanation.',
  'hd.notesOn': 'On',
  'hd.notesOff': 'Off',
  'hd.shareText': 'A hadith of the Prophet ﷺ, shared from Ayah Studio:',
  'hd.shareFoot': 'Hadith text and translation: HadeethEnc.com',
  'hd.shareAs': 'Share this hadith',
  'hd.withLink': 'With the app link',
  'hd.cardOnly': 'Card only',
  'hd.close': 'Close',
};

const ar: Partial<Record<HadithKey, string>> = {
  'hd.title': 'حديث',
  'hd.mine': 'أحاديثي',
  'hd.ofDay': 'حديث اليوم',
  'hd.ofDaySub': 'حديث صحيح جديد لك كل يوم',
  'hd.save': 'احفظ',
  'hd.saved': 'محفوظ',
  'hd.savedToast': 'حُفظ في أحاديثي',
  'hd.share': 'شارك',
  'hd.copy': 'انسخ',
  'hd.copied': 'نُسخ',
  'hd.explain': 'الشرح',
  'hd.lessons': 'من فوائد الحديث',
  'hd.arabic': 'النص العربي',
  'hd.grade': 'الدرجة: {g}',
  'hd.credit': 'من موسوعة الأحاديث النبوية المترجمة HadeethEnc.com، وفيها يحكم العلماء على كل حديث وترجماته.',
  'hd.readMore': 'اقرأه في موسوعة الأحاديث',
  'hd.offline': 'يظهر الشرح حين تتصل بالإنترنت.',
  'hd.none': 'اضغط «احفظ» على حديث ليُحفظ هنا.',
  'hd.failed': 'تعذّر تحميل الأحاديث. تحقق من الاتصال وحاول مرة أخرى.',
  'hd.open': 'اقرأ',
  'hd.inNotes': 'حديث مع كل تذكير',
  'hd.notesHelp': 'يحمل كل تذكير بالصلاة حديثًا صحيحًا عن النبي ﷺ، مختلفًا في كل مرة. اضغطه لتقرأ شرحه.',
  'hd.notesOn': 'مفعّل',
  'hd.notesOff': 'متوقف',
  'hd.shareText': 'حديث عن النبي ﷺ، من تطبيق Ayah Studio:',
  'hd.shareFoot': 'نص الحديث وترجمته: موسوعة الأحاديث النبوية HadeethEnc.com',
  'hd.shareAs': 'شارك هذا الحديث',
  'hd.withLink': 'مع رابط التطبيق',
  'hd.cardOnly': 'البطاقة فقط',
  'hd.close': 'إغلاق',
};

export type HadithKey = keyof typeof en;

export function hdt(key: HadithKey, vars?: Record<string, string | number>): string {
  const s = (lang() === 'ar' ? ar[key] : tr('hadith', key)) ?? en[key];
  return fill(s, vars);
}
