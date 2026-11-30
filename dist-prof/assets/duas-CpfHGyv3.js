const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./prayer-Cgdhq_zc.js","./prayer-BW3a7PGE.js","./preload-helper-pLTTlFDv.js","./location-BG8lF0Hi.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/data/duas.ts
var PRAYER_LIST = [
	"fajr",
	"dhuhr",
	"asr",
	"maghrib",
	"isha"
];
var data = null;
function loadDuas() {
	data ??= fetch(`./data/duas.json?v=6c4bf3575ee3`).then((r) => {
		if (!r.ok) throw new Error(`duas.json HTTP ${r.status}`);
		return r.json();
	}).then((d) => d.moments);
	data.catch(() => {
		data = null;
	});
	return data;
}
/** The session key: the adhan and the salah have one per prayer. */
var momentKey = (m, p) => m === "salah" || m === "adhan" ? `${m}:${p ?? "fajr"}` : m;
/** A moment's list for a prayer, each with the count the book gives after it. */
function momentList(all, m, p = "fajr") {
	return all[m].filter((d) => !d.prayers || m !== "salah" || d.prayers.includes(p)).map((d) => d.countBy?.[p] ? {
		...d,
		count: d.countBy[p]
	} : d);
}
/** The prayer whose time it is now (the last one that came in; before Fajr = last night's Isha).
* From the prayer times when a location is set, else from the hour. */
async function prayerNow(now = /* @__PURE__ */ new Date()) {
	try {
		const { prayerDay, prayerSettings } = await __vitePreload(async () => {
			const { prayerDay, prayerSettings } = await import("./prayer-Cgdhq_zc.js");
			return {
				prayerDay,
				prayerSettings
			};
		}, __vite__mapDeps([0,1,2,3,4,5,6,7]), import.meta.url);
		if (prayerSettings().lat != null) {
			const t = await prayerDay(now);
			if (t) {
				const at = [
					["fajr", t[0]],
					["dhuhr", t[2]],
					["asr", t[3]],
					["maghrib", t[4]],
					["isha", t[5]]
				];
				let cur = "isha";
				for (const [p, d] of at) if (now >= d) cur = p;
				return cur;
			}
		}
	} catch {}
	const h = now.getHours();
	return h < 4 ? "isha" : h < 12 ? "fajr" : h < 15 ? "dhuhr" : h < 18 ? "asr" : h < 20 ? "maghrib" : "isha";
}
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** The night a moment belongs to: the evening's date (01:00 is still last night). */
var nightKey = (d = /* @__PURE__ */ new Date()) => dayKey(/* @__PURE__ */ new Date(d.getTime() - 432e5));
/** The bedtime du'a were said in full tonight. */
function bedtimeSaid(now = /* @__PURE__ */ new Date()) {
	try {
		localStorage.setItem("bedtimeDone", nightKey(now));
	} catch {}
}
/** The dawn rises the morning after (03:00–12:00, once a day). */
function dawnDue(now = /* @__PURE__ */ new Date()) {
	const hr = now.getHours();
	if (hr < 3 || hr >= 12) return false;
	try {
		return localStorage.getItem("dawnSeen") !== dayKey(now) && localStorage.getItem("bedtimeDone") === nightKey(now);
	} catch {
		return false;
	}
}
//#endregion
export { momentKey as a, prayerNow as c, loadDuas as i, bedtimeSaid as n, momentList as o, dawnDue as r, nightKey as s, PRAYER_LIST as t };
