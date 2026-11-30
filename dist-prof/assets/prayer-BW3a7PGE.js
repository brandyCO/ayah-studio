import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { t as getLocation } from "./location-BG8lF0Hi.js";
//#region src/data/prayer.ts
var METHODS = [
	"MuslimWorldLeague",
	"UmmAlQura",
	"Egyptian",
	"Karachi",
	"NorthAmerica",
	"Dubai",
	"Qatar",
	"Kuwait",
	"Singapore",
	"Turkey",
	"Tehran",
	"MoonsightingCommittee"
];
var PRAYERS = [
	"fajr",
	"sunrise",
	"dhuhr",
	"asr",
	"maghrib",
	"isha"
];
/** A first guess from the time zone; the user can change it. */
function guessMethod() {
	let tz = "";
	try {
		tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
	} catch {}
	return {
		method: {
			"Asia/Riyadh": "UmmAlQura",
			"Asia/Aden": "UmmAlQura",
			"Africa/Cairo": "Egyptian",
			"Asia/Karachi": "Karachi",
			"Asia/Dubai": "Dubai",
			"Asia/Muscat": "Dubai",
			"Asia/Qatar": "Qatar",
			"Asia/Bahrain": "Qatar",
			"Asia/Kuwait": "Kuwait",
			"Asia/Singapore": "Singapore",
			"Asia/Kuala_Lumpur": "Singapore",
			"Asia/Jakarta": "Singapore",
			"Asia/Makassar": "Singapore",
			"Asia/Jayapura": "Singapore",
			"Asia/Brunei": "Singapore",
			"Europe/Istanbul": "Turkey",
			"Asia/Tehran": "Tehran"
		}[tz] ?? (tz.startsWith("America/") ? "NorthAmerica" : "MuslimWorldLeague"),
		hanafi: [
			"Asia/Karachi",
			"Asia/Kabul",
			"Asia/Dhaka",
			"Asia/Kolkata",
			"Asia/Calcutta",
			"Europe/Istanbul",
			"Asia/Tashkent"
		].includes(tz)
	};
}
function prayerSettings() {
	const base = {
		lat: null,
		lng: null,
		lockScreen: false,
		...guessMethod()
	};
	try {
		const v = JSON.parse(localStorage.getItem("prayer") ?? "null");
		if (!v || typeof v !== "object") return base;
		const num = (x, lim) => typeof x === "number" && Math.abs(x) <= lim ? x : null;
		return {
			lat: num(v.lat, 90),
			lng: num(v.lng, 180),
			method: METHODS.includes(v.method) ? v.method : base.method,
			hanafi: typeof v.hanafi === "boolean" ? v.hanafi : base.hanafi,
			lockScreen: v.lockScreen === true
		};
	} catch {
		return base;
	}
}
function setPrayerSettings(s) {
	try {
		localStorage.setItem("prayer", JSON.stringify(s));
	} catch {}
	window.dispatchEvent(new Event("prayer-changed"));
}
var lib = null;
var loadAdhan = async () => lib ??= await __vitePreload(() => import("./Adhan-CTlUhAzk.js"), [], import.meta.url);
/** The six times of a day (Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha), or null without a location. */
async function prayerDay(date = /* @__PURE__ */ new Date(), s = prayerSettings()) {
	if (s.lat === null || s.lng === null) return null;
	const a = await loadAdhan();
	const params = a.CalculationMethod[s.method]();
	params.madhab = s.hanafi ? a.Madhab.Hanafi : a.Madhab.Shafi;
	if (Math.abs(s.lat) > 48) params.highLatitudeRule = a.HighLatitudeRule.recommended(new a.Coordinates(s.lat, s.lng));
	const p = new a.PrayerTimes(new a.Coordinates(s.lat, s.lng), date, params);
	return [
		p.fajr,
		p.sunrise,
		p.dhuhr,
		p.asr,
		p.maghrib,
		p.isha
	];
}
/** The next prayer (sunrise is not one) from now, possibly tomorrow's Fajr. */
async function nextPrayer(now = /* @__PURE__ */ new Date()) {
	const today = await prayerDay(now);
	if (!today) return null;
	for (let i = 0; i < 6; i++) if (i !== 1 && today[i] > now) return {
		name: PRAYERS[i],
		at: today[i]
	};
	const tomorrow = await prayerDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
	return tomorrow ? {
		name: "fajr",
		at: tomorrow[0]
	} : null;
}
/** Asks for the location (rounded to 0.01°, about 1 km) and saves it. */
async function locatePrayer() {
	const r = await getLocation(true);
	if (r.ok) setPrayerSettings({
		...prayerSettings(),
		lat: r.lat,
		lng: r.lng
	});
	return r;
}
//#endregion
export { nextPrayer as a, setPrayerSettings as c, locatePrayer as i, PRAYERS as n, prayerDay as o, loadAdhan as r, prayerSettings as s, METHODS as t };
