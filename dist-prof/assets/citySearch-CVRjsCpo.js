import { _ as t, l as lang } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { c as setPrayerSettings, s as prayerSettings } from "./prayer-BW3a7PGE.js";
/* empty css                */
//#region src/data/cities.ts
var CITIES = [
	{
		en: "Makkah",
		ar: "مكة المكرمة",
		c: "SA",
		lat: 21.42,
		lng: 39.83
	},
	{
		en: "Madinah",
		ar: "المدينة المنورة",
		c: "SA",
		lat: 24.47,
		lng: 39.61
	},
	{
		en: "Riyadh",
		ar: "الرياض",
		c: "SA",
		lat: 24.71,
		lng: 46.68
	},
	{
		en: "Jeddah",
		ar: "جدة",
		c: "SA",
		lat: 21.49,
		lng: 39.19
	},
	{
		en: "Dammam",
		ar: "الدمام",
		c: "SA",
		lat: 26.43,
		lng: 50.1
	},
	{
		en: "Dubai",
		ar: "دبي",
		c: "AE",
		lat: 25.2,
		lng: 55.27
	},
	{
		en: "Abu Dhabi",
		ar: "أبوظبي",
		c: "AE",
		lat: 24.45,
		lng: 54.38
	},
	{
		en: "Sharjah",
		ar: "الشارقة",
		c: "AE",
		lat: 25.35,
		lng: 55.39
	},
	{
		en: "Doha",
		ar: "الدوحة",
		c: "QA",
		lat: 25.29,
		lng: 51.53
	},
	{
		en: "Kuwait City",
		ar: "مدينة الكويت",
		c: "KW",
		lat: 29.38,
		lng: 47.99
	},
	{
		en: "Manama",
		ar: "المنامة",
		c: "BH",
		lat: 26.23,
		lng: 50.59
	},
	{
		en: "Muscat",
		ar: "مسقط",
		c: "OM",
		lat: 23.59,
		lng: 58.41
	},
	{
		en: "Sana'a",
		ar: "صنعاء",
		c: "YE",
		lat: 15.37,
		lng: 44.19
	},
	{
		en: "Aden",
		ar: "عدن",
		c: "YE",
		lat: 12.79,
		lng: 45.02
	},
	{
		en: "Amman",
		ar: "عمّان",
		c: "JO",
		lat: 31.95,
		lng: 35.93
	},
	{
		en: "Jerusalem",
		ar: "القدس",
		c: "PS",
		lat: 31.78,
		lng: 35.23
	},
	{
		en: "Gaza",
		ar: "غزة",
		c: "PS",
		lat: 31.5,
		lng: 34.47
	},
	{
		en: "Beirut",
		ar: "بيروت",
		c: "LB",
		lat: 33.89,
		lng: 35.5
	},
	{
		en: "Tripoli (Lebanon)",
		ar: "طرابلس (لبنان)",
		c: "LB",
		lat: 34.44,
		lng: 35.83
	},
	{
		en: "Damascus",
		ar: "دمشق",
		c: "SY",
		lat: 33.51,
		lng: 36.29
	},
	{
		en: "Aleppo",
		ar: "حلب",
		c: "SY",
		lat: 36.2,
		lng: 37.13
	},
	{
		en: "Baghdad",
		ar: "بغداد",
		c: "IQ",
		lat: 33.31,
		lng: 44.36
	},
	{
		en: "Basra",
		ar: "البصرة",
		c: "IQ",
		lat: 30.51,
		lng: 47.78
	},
	{
		en: "Erbil",
		ar: "أربيل",
		c: "IQ",
		lat: 36.19,
		lng: 44.01
	},
	{
		en: "Cairo",
		ar: "القاهرة",
		c: "EG",
		lat: 30.04,
		lng: 31.24
	},
	{
		en: "Alexandria",
		ar: "الإسكندرية",
		c: "EG",
		lat: 31.2,
		lng: 29.92
	},
	{
		en: "Khartoum",
		ar: "الخرطوم",
		c: "SD",
		lat: 15.5,
		lng: 32.56
	},
	{
		en: "Tripoli (Libya)",
		ar: "طرابلس (ليبيا)",
		c: "LY",
		lat: 32.89,
		lng: 13.19
	},
	{
		en: "Tunis",
		ar: "تونس",
		c: "TN",
		lat: 36.81,
		lng: 10.18
	},
	{
		en: "Algiers",
		ar: "الجزائر",
		c: "DZ",
		lat: 36.75,
		lng: 3.06
	},
	{
		en: "Casablanca",
		ar: "الدار البيضاء",
		c: "MA",
		lat: 33.57,
		lng: -7.59
	},
	{
		en: "Rabat",
		ar: "الرباط",
		c: "MA",
		lat: 34.02,
		lng: -6.84
	},
	{
		en: "Marrakesh",
		ar: "مراكش",
		c: "MA",
		lat: 31.63,
		lng: -8.01
	},
	{
		en: "Nouakchott",
		ar: "نواكشوط",
		c: "MR",
		lat: 18.07,
		lng: -15.96
	},
	{
		en: "Mogadishu",
		ar: "مقديشو",
		c: "SO",
		lat: 2.05,
		lng: 45.32
	},
	{
		en: "Djibouti",
		ar: "جيبوتي",
		c: "DJ",
		lat: 11.59,
		lng: 43.15
	},
	{
		en: "Istanbul",
		ar: "إسطنبول",
		c: "TR",
		lat: 41.01,
		lng: 28.98
	},
	{
		en: "Ankara",
		ar: "أنقرة",
		c: "TR",
		lat: 39.93,
		lng: 32.86
	},
	{
		en: "Tehran",
		ar: "طهران",
		c: "IR",
		lat: 35.69,
		lng: 51.39
	},
	{
		en: "Kabul",
		ar: "كابل",
		c: "AF",
		lat: 34.53,
		lng: 69.17
	},
	{
		en: "Karachi",
		ar: "كراتشي",
		c: "PK",
		lat: 24.86,
		lng: 67.01
	},
	{
		en: "Lahore",
		ar: "لاهور",
		c: "PK",
		lat: 31.55,
		lng: 74.34
	},
	{
		en: "Islamabad",
		ar: "إسلام آباد",
		c: "PK",
		lat: 33.68,
		lng: 73.05
	},
	{
		en: "Delhi",
		ar: "دلهي",
		c: "IN",
		lat: 28.61,
		lng: 77.21
	},
	{
		en: "Mumbai",
		ar: "مومباي",
		c: "IN",
		lat: 19.08,
		lng: 72.88
	},
	{
		en: "Hyderabad",
		ar: "حيدر آباد",
		c: "IN",
		lat: 17.39,
		lng: 78.49
	},
	{
		en: "Dhaka",
		ar: "دكا",
		c: "BD",
		lat: 23.81,
		lng: 90.41
	},
	{
		en: "Jakarta",
		ar: "جاكرتا",
		c: "ID",
		lat: -6.21,
		lng: 106.85
	},
	{
		en: "Surabaya",
		ar: "سورابايا",
		c: "ID",
		lat: -7.26,
		lng: 112.75
	},
	{
		en: "Kuala Lumpur",
		ar: "كوالالمبور",
		c: "MY",
		lat: 3.14,
		lng: 101.69
	},
	{
		en: "Singapore",
		ar: "سنغافورة",
		c: "SG",
		lat: 1.35,
		lng: 103.82
	},
	{
		en: "Tashkent",
		ar: "طشقند",
		c: "UZ",
		lat: 41.3,
		lng: 69.24
	},
	{
		en: "Almaty",
		ar: "ألماتي",
		c: "KZ",
		lat: 43.24,
		lng: 76.89
	},
	{
		en: "Baku",
		ar: "باكو",
		c: "AZ",
		lat: 40.41,
		lng: 49.87
	},
	{
		en: "Lagos",
		ar: "لاغوس",
		c: "NG",
		lat: 6.52,
		lng: 3.38
	},
	{
		en: "Kano",
		ar: "كانو",
		c: "NG",
		lat: 12,
		lng: 8.52
	},
	{
		en: "Dakar",
		ar: "داكار",
		c: "SN",
		lat: 14.72,
		lng: -17.47
	},
	{
		en: "Nairobi",
		ar: "نيروبي",
		c: "KE",
		lat: -1.29,
		lng: 36.82
	},
	{
		en: "Dar es Salaam",
		ar: "دار السلام",
		c: "TZ",
		lat: -6.79,
		lng: 39.21
	},
	{
		en: "Johannesburg",
		ar: "جوهانسبرغ",
		c: "ZA",
		lat: -26.2,
		lng: 28.05
	},
	{
		en: "Cape Town",
		ar: "كيب تاون",
		c: "ZA",
		lat: -33.92,
		lng: 18.42
	},
	{
		en: "London",
		ar: "لندن",
		c: "GB",
		lat: 51.51,
		lng: -.13
	},
	{
		en: "Birmingham",
		ar: "برمنغهام",
		c: "GB",
		lat: 52.49,
		lng: -1.89
	},
	{
		en: "Manchester",
		ar: "مانشستر",
		c: "GB",
		lat: 53.48,
		lng: -2.24
	},
	{
		en: "Paris",
		ar: "باريس",
		c: "FR",
		lat: 48.86,
		lng: 2.35
	},
	{
		en: "Marseille",
		ar: "مرسيليا",
		c: "FR",
		lat: 43.3,
		lng: 5.37
	},
	{
		en: "Brussels",
		ar: "بروكسل",
		c: "BE",
		lat: 50.85,
		lng: 4.35
	},
	{
		en: "Amsterdam",
		ar: "أمستردام",
		c: "NL",
		lat: 52.37,
		lng: 4.9
	},
	{
		en: "Berlin",
		ar: "برلين",
		c: "DE",
		lat: 52.52,
		lng: 13.4
	},
	{
		en: "Frankfurt",
		ar: "فرانكفورت",
		c: "DE",
		lat: 50.11,
		lng: 8.68
	},
	{
		en: "Vienna",
		ar: "فيينا",
		c: "AT",
		lat: 48.21,
		lng: 16.37
	},
	{
		en: "Stockholm",
		ar: "ستوكهولم",
		c: "SE",
		lat: 59.33,
		lng: 18.07
	},
	{
		en: "Oslo",
		ar: "أوسلو",
		c: "NO",
		lat: 59.91,
		lng: 10.75
	},
	{
		en: "Copenhagen",
		ar: "كوبنهاغن",
		c: "DK",
		lat: 55.68,
		lng: 12.57
	},
	{
		en: "Madrid",
		ar: "مدريد",
		c: "ES",
		lat: 40.42,
		lng: -3.7
	},
	{
		en: "Rome",
		ar: "روما",
		c: "IT",
		lat: 41.9,
		lng: 12.5
	},
	{
		en: "Sarajevo",
		ar: "سراييفو",
		c: "BA",
		lat: 43.86,
		lng: 18.41
	},
	{
		en: "Moscow",
		ar: "موسكو",
		c: "RU",
		lat: 55.76,
		lng: 37.62
	},
	{
		en: "Kazan",
		ar: "قازان",
		c: "RU",
		lat: 55.8,
		lng: 49.11
	},
	{
		en: "New York",
		ar: "نيويورك",
		c: "US",
		lat: 40.71,
		lng: -74.01
	},
	{
		en: "Chicago",
		ar: "شيكاغو",
		c: "US",
		lat: 41.88,
		lng: -87.63
	},
	{
		en: "Houston",
		ar: "هيوستن",
		c: "US",
		lat: 29.76,
		lng: -95.37
	},
	{
		en: "Dearborn",
		ar: "ديربورن",
		c: "US",
		lat: 42.32,
		lng: -83.18
	},
	{
		en: "Los Angeles",
		ar: "لوس أنجلوس",
		c: "US",
		lat: 34.05,
		lng: -118.24
	},
	{
		en: "Toronto",
		ar: "تورونتو",
		c: "CA",
		lat: 43.65,
		lng: -79.38
	},
	{
		en: "Montreal",
		ar: "مونتريال",
		c: "CA",
		lat: 45.5,
		lng: -73.57
	},
	{
		en: "Sydney",
		ar: "سيدني",
		c: "AU",
		lat: -33.87,
		lng: 151.21
	},
	{
		en: "Melbourne",
		ar: "ملبورن",
		c: "AU",
		lat: -37.81,
		lng: 144.96
	},
	{
		en: "São Paulo",
		ar: "ساو باولو",
		c: "BR",
		lat: -23.55,
		lng: -46.63
	}
];
//#endregion
//#region src/ui/citySearch.ts
var fold = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ْٰ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");
function citySearch() {
	const input = h("input", {
		class: "search",
		type: "search",
		placeholder: t("pr.cityPh"),
		"aria-label": t("pr.city")
	});
	const list = h("div", { class: "menu city-list" });
	const name = (c) => lang() === "ar" ? c.ar : c.en;
	const pick = (c) => {
		setPrayerSettings({
			...prayerSettings(),
			lat: c.lat,
			lng: c.lng
		});
		haptic(10);
		toast(t("pr.citySet", { name: name(c) }));
	};
	const paint = () => {
		const q = fold(input.value.trim());
		if (!q) {
			list.replaceChildren();
			return;
		}
		const hits = CITIES.filter((c) => fold(c.en).includes(q) || fold(c.ar).includes(q)).slice(0, 6);
		list.replaceChildren(...hits.length ? hits.map((c) => h("button", {
			class: "menu-item",
			type: "button",
			onclick: () => pick(c)
		}, name(c))) : [h("p", { class: "muted small" }, t("pr.cityNone"))]);
	};
	input.addEventListener("input", paint);
	return h("div", { class: "city-search" }, h("b", { class: "set-label" }, t("pr.city")), input, list);
}
//#endregion
export { citySearch };
