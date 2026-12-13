// Strings for the guided tour after onboarding (src/ui/guide.ts, owner request 2026-11-30). English is the source;
// Arabic here, the other languages in the locale bundles (module `guide`).
import { fill, lang, tr } from './index';
import './late'; // the English strings outside the first page

const en = {
  'gd.hi': 'Assalamu alaykum! Let me show you around. It takes one minute.',
  'gd.start': 'Show me',
  'gd.skip': 'Skip',
  'gd.next': 'Next',
  'gd.page': 'This is your mushaf. Swipe to turn the page. Hold an ayah to listen, copy it or make a reel.',
  'gd.goalsTap': 'Your daily goals live here. Tap {tab}.',
  'gd.flame': 'This is your flame. Meet your goal each day and it keeps burning.',
  'gd.hifz': 'Memorise a little every day. Your hifz plan is here.',
  'gd.createTap': 'Turn any ayah into a beautiful reel. Tap {tab}.',
  'gd.createSay': 'Recitation, words and a calm scene, all ready. Make your first reel whenever you like.',
  'gd.learnTap': 'Learn step by step: hifz, the meanings of the Quran, Quranic Arabic, hadith and deen. Tap {tab}.',
  'gd.learnSay': 'Pick a course here. Short lessons, from easiest to hardest.',
  'gd.ranksTap': 'Read together with others in a weekly league. Tap {tab}.',
  'gd.ranks': 'Every page, minute and dhikr earns XP. Climb your league each week.',
  'gd.meTap': 'And this is you. Tap {tab}.',
  'gd.me': 'Your profile: dress your character, collect badges and build your room.',
  'gd.done': 'You are all set. Let’s read!',
  'gd.read': 'Start reading',
  'gd.label': 'Guided tour',
};

const ar: Partial<Record<GuideKey, string>> = {
  'gd.hi': 'السلام عليكم! دعني أريك التطبيق، لن يأخذ إلا دقيقة.',
  'gd.start': 'أرني',
  'gd.skip': 'تخطَّ',
  'gd.next': 'التالي',
  'gd.page': 'هذا مصحفك. اسحب لتقلب الصفحة. اضغط مطولًا على آية لتستمع إليها أو تنسخها أو تصنع منها مقطعًا.',
  'gd.goalsTap': 'أهدافك اليومية هنا. اضغط على «{tab}».',
  'gd.flame': 'هذه شعلتك. حقّق هدفك كل يوم لتبقى مشتعلة.',
  'gd.hifz': 'احفظ قليلًا كل يوم. خطة حفظك هنا.',
  'gd.createTap': 'حوّل أي آية إلى مقطع جميل. اضغط على «{tab}».',
  'gd.createSay': 'التلاوة والكلمات ومشهد هادئ، كلها جاهزة. اصنع أول مقطع لك متى شئت.',
  'gd.learnTap': 'تعلّم خطوة خطوة: الحفظ، ومعاني القرآن، والعربية القرآنية، والحديث، والدين. اضغط على «{tab}».',
  'gd.learnSay': 'اختر دورة من هنا. دروس قصيرة من الأسهل إلى الأصعب.',
  'gd.ranksTap': 'اقرأ مع غيرك في دوري أسبوعي. اضغط على «{tab}».',
  'gd.ranks': 'كل صفحة ودقيقة وذكر تكسبك XP. ارتقِ في دوريك كل أسبوع.',
  'gd.meTap': 'وهذا أنت. اضغط على «{tab}».',
  'gd.me': 'ملفك: ألبس شخصيتك، واجمع الأوسمة، وابنِ غرفتك.',
  'gd.done': 'كل شيء جاهز. هيا نقرأ!',
  'gd.read': 'ابدأ القراءة',
  'gd.label': 'جولة تعريفية',
};

export type GuideKey = keyof typeof en;

export function gdt(key: GuideKey, vars?: Record<string, string | number>): string {
  const s = (lang() === 'ar' ? ar[key] : tr('guide', key)) ?? en[key];
  return fill(s, vars);
}
