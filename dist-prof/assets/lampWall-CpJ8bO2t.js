import { a as fill, b as tr, l as lang } from "./i18n-BgKUMknB.js";
//#region src/i18n/lampWall.ts
var en = {
	"lw.title": "Lamp wall",
	"lw.sub": "Light a lamp for someone who has passed away. Everyone who sees it can say Ameen to your du'a.",
	"lw.counts": "{w} lit this week · {n} in all",
	"lw.light": "Light a lamp",
	"lw.empty": "No lamps yet. Be the first to light one.",
	"lw.signIn": "Sign in on Ranks to see the wall and light a lamp.",
	"lw.toRanks": "Open Ranks",
	"lw.loading": "Lighting the wall…",
	"lw.offline": "The wall needs the internet.",
	"lw.for": "For",
	"lw.name": "Their first name",
	"lw.namePh": "e.g. Fatimah",
	"lw.him": "Him",
	"lw.her": "Her",
	"lw.dua": "Your du'a",
	"lw.size": "The lamp",
	"lw.s50": "Small",
	"lw.s100": "Lantern",
	"lw.s250": "Great lantern",
	"lw.showMe": "Show my name under it",
	"lw.go": "Light it · {n}",
	"lw.need": "{n} more Light needed",
	"lw.lit": "Your lamp is lit",
	"lw.forName": "for {name}",
	"lw.by": "lit by {name}",
	"lw.byHidden": "lit by someone",
	"lw.yours": "Your lamp",
	"lw.ameen": "Ameen",
	"lw.said": "You said Ameen",
	"lw.ameenN": "{n} said Ameen",
	"lw.report": "Report",
	"lw.reported": "Thank you. We will look at it.",
	"lw.reportAsk": "Report this lamp? Three reports take it down.",
	"lw.remove": "Take it down",
	"lw.removeAsk": "Take your lamp down? The Light spent stays spent.",
	"lw.src": "Sahih Muslim {n}",
	"lw.note": "Light is never money. The lamp carries your du'a and asks others to say Ameen.",
	"lw.door": "Light a lamp for someone you miss",
	"lw.doorSub": "A shared wall of du'as for those who passed away",
	"lw.mine": "You lit {n}"
};
var ar = {
	"lw.title": "جدار القناديل",
	"lw.sub": "أضئ قنديلًا لمن رحل عنّا، ويستطيع كل من يراه أن يؤمّن على دعائك.",
	"lw.counts": "{w} هذا الأسبوع · {n} في المجموع",
	"lw.light": "أضئ قنديلًا",
	"lw.empty": "لا قناديل بعد، كن أول من يضيء قنديلًا.",
	"lw.signIn": "سجّل الدخول في الترتيب لترى الجدار وتضيء قنديلًا.",
	"lw.toRanks": "افتح الترتيب",
	"lw.loading": "نضيء الجدار…",
	"lw.offline": "الجدار يحتاج إلى الإنترنت.",
	"lw.for": "لمن",
	"lw.name": "الاسم الأول",
	"lw.namePh": "مثل: فاطمة",
	"lw.him": "له",
	"lw.her": "لها",
	"lw.dua": "دعاؤك",
	"lw.size": "القنديل",
	"lw.s50": "صغير",
	"lw.s100": "فانوس",
	"lw.s250": "فانوس كبير",
	"lw.showMe": "أظهر اسمي تحته",
	"lw.go": "أضئه · {n}",
	"lw.need": "تحتاج {n} نورًا أكثر",
	"lw.lit": "أُضيء قنديلك",
	"lw.forName": "لـ{name}",
	"lw.by": "أضاءه {name}",
	"lw.byHidden": "أضاءه أحدهم",
	"lw.yours": "قنديلك",
	"lw.ameen": "آمين",
	"lw.said": "قلت آمين",
	"lw.ameenN": "{n} قالوا آمين",
	"lw.report": "إبلاغ",
	"lw.reported": "شكرًا لك، سننظر فيه.",
	"lw.reportAsk": "الإبلاغ عن هذا القنديل؟ ثلاثة بلاغات تُخفيه.",
	"lw.remove": "أزله",
	"lw.removeAsk": "إزالة قنديلك؟ النور المنفق لا يعود.",
	"lw.src": "صحيح مسلم {n}",
	"lw.note": "النور ليس مالًا أبدًا. القنديل يحمل دعاءك ويدعو غيرك إلى التأمين عليه.",
	"lw.door": "أضئ قنديلًا لمن تفتقده",
	"lw.doorSub": "جدار مشترك من الدعاء لمن رحلوا",
	"lw.mine": "أضأت {n}"
};
function lwt(key, vars) {
	const s = (lang() === "ar" ? ar[key] : tr("lampWall", key)) ?? en[key];
	return fill(s, vars);
}
/** The four du'as (Sahih Muslim 963 and 920), for him or for her. Arabic is the hadith's own wording. */
var DUAS = [
	{
		ar: ["اللهم اغفر له وارحمه وعافه واعف عنه", "اللهم اغفر لها وارحمها وعافها واعف عنها"],
		en: ["O Allah, forgive him, have mercy on him, keep him safe and pardon him.", "O Allah, forgive her, have mercy on her, keep her safe and pardon her."],
		src: 963
	},
	{
		ar: ["اللهم اغفر له وارفع درجته في المهديين", "اللهم اغفر لها وارفع درجتها في المهديين"],
		en: ["O Allah, forgive him and raise his rank among the rightly guided.", "O Allah, forgive her and raise her rank among the rightly guided."],
		src: 920
	},
	{
		ar: ["اللهم أبدله دارا خيرا من داره", "اللهم أبدلها دارا خيرا من دارها"],
		en: ["O Allah, give him a home better than his home.", "O Allah, give her a home better than her home."],
		src: 963
	},
	{
		ar: ["اللهم افسح له في قبره ونور له فيه", "اللهم افسح لها في قبرها ونور لها فيه"],
		en: ["O Allah, make his grave spacious for him and fill it with light.", "O Allah, make her grave spacious for her and fill it with light."],
		src: 920
	}
];
//#endregion
export { lwt as n, DUAS as t };
