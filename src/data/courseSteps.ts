// Steps (spec format 9): an act of worship as its steps, each tagged Fard or Sunnah (agreed with Marwan 14 Dec:
// the full sunnah wudu, a fard-only lesson first; where the madhhabs differ, a small note and never a pick; user
// friendly first: big taps, a hint after one miss, the first try free). The step names are ours, plain and short;
// each says where it comes from (the ayah or the hadith shown in the same unit). FOR THE SCHOLAR'S REVIEW BEFORE
// RELEASE (tags and notes). English and Arabic; other languages fall back to English.
export interface Step { id: string; t: string; fard: boolean; /** where it comes from */ src: string; /** where the madhhabs differ */ note?: string }
export interface Steps { title: string; fardTitle: string; steps: Step[] }

const AYAH_EN = 'Quran 5:6', HAD_EN = "Hadith of 'Uthman (agreed upon)";
const AYAH_AR = 'المائدة: ٦', HAD_AR = 'حديث عثمان (متفق عليه)';

const WUDU: Record<string, Steps> = {
  en: { title: 'Wudu, the full sunnah way', fardTitle: 'The fard of wudu', steps: [
    { id: 'niyyah', t: 'Intend wudu in your heart', fard: true, src: 'Hadith 1 of the Forty (agreed upon)', note: 'Hanafis count the intention as sunnah.' },
    { id: 'bism', t: 'Say Bismillah', fard: false, src: 'Sunnah', note: 'Hanbalis hold it required when remembered.' },
    { id: 'hands', t: 'Wash both hands three times', fard: false, src: HAD_EN },
    { id: 'mouth', t: 'Rinse the mouth and the nose', fard: false, src: HAD_EN, note: 'Hanbalis count rinsing the mouth and nose as fard.' },
    { id: 'face', t: 'Wash the face', fard: true, src: AYAH_EN, note: 'Once is fard; three times is sunnah.' },
    { id: 'arms', t: 'Wash the arms to the elbows, right first', fard: true, src: AYAH_EN, note: 'Starting with the right is sunnah.' },
    { id: 'head', t: 'Wipe over the head', fard: true, src: AYAH_EN, note: 'How much of the head differs between the madhhabs.' },
    { id: 'ears', t: 'Wipe the ears', fard: false, src: 'Sunnah' },
    { id: 'feet', t: 'Wash the feet to the ankles, right first', fard: true, src: AYAH_EN },
    { id: 'shahada', t: 'Say the shahada after wudu', fard: false, src: 'Sahih Muslim' }] },
  ar: { title: 'الوضوء بسننه كاملًا', fardTitle: 'فروض الوضوء', steps: [
    { id: 'niyyah', t: 'انوِ الوضوء بقلبك', fard: true, src: 'الحديث الأول من الأربعين (متفق عليه)', note: 'النية عند الحنفية سنّة.' },
    { id: 'bism', t: 'قل: بسم الله', fard: false, src: 'سنّة', note: 'الحنابلة يوجبونها مع الذِّكر.' },
    { id: 'hands', t: 'اغسل كفّيك ثلاثًا', fard: false, src: HAD_AR },
    { id: 'mouth', t: 'تمضمض واستنشق', fard: false, src: HAD_AR, note: 'المضمضة والاستنشاق فرض عند الحنابلة.' },
    { id: 'face', t: 'اغسل وجهك', fard: true, src: AYAH_AR, note: 'مرة واحدة فرض، والتثليث سنّة.' },
    { id: 'arms', t: 'اغسل يديك إلى المرفقين، اليمنى أولًا', fard: true, src: AYAH_AR, note: 'البدء باليمنى سنّة.' },
    { id: 'head', t: 'امسح برأسك', fard: true, src: AYAH_AR, note: 'القدر الواجب مسحه من الرأس مختلف فيه بين المذاهب.' },
    { id: 'ears', t: 'امسح أذنيك', fard: false, src: 'سنّة' },
    { id: 'feet', t: 'اغسل رجليك إلى الكعبين، اليمنى أولًا', fard: true, src: AYAH_AR },
    { id: 'shahada', t: 'تشهّد بعد الوضوء', fard: false, src: 'صحيح مسلم' }] },
};

/** Which unit teaches which steps: taharah u5 holds 'Uthman's wudu hadith (HadeethEnc 3313). */
export const STEP_UNITS: Record<string, { steps: string; item: number }> = { 'taharah:u5': { steps: 'wudu', item: 3313 } };

export function stepsOf(name: string, lang: string): Steps | null { return name === 'wudu' ? WUDU[lang] ?? WUDU.en : null; }
