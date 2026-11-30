const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./prayer-Cgdhq_zc.js","./prayer-BW3a7PGE.js","./preload-helper-pLTTlFDv.js","./location-BG8lF0Hi.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/data/nightCalm.ts
var KEY = "calmTimes";
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var at = (d, h, m) => {
	const x = new Date(d);
	x.setHours(h, m, 0, 0);
	return x.getTime();
};
function kept(now) {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return v && v.day === dayKey(now) ? v : null;
	} catch {
		return null;
	}
}
/** True from tonight's Isha until the next Fajr (or 21:00 → 04:30 without a location). */
function isCalm(now = /* @__PURE__ */ new Date()) {
	const t = kept(now);
	const isha = t?.isha ?? at(now, 21, 0);
	const fajr = t?.fajr ?? at(now, 4, 30);
	const ms = now.getTime();
	return ms >= isha || ms < fajr;
}
var timer = 0;
/** Keeps `html.calm` in step with the night; asks for today's prayer times once a day. */
function watchCalm() {
	const now = /* @__PURE__ */ new Date();
	if (!kept(now)) __vitePreload(async () => {
		const { prayerDay } = await import("./prayer-Cgdhq_zc.js");
		return { prayerDay };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7]), import.meta.url).then(async ({ prayerDay }) => {
		const p = await prayerDay(now);
		if (!p) return;
		try {
			localStorage.setItem(KEY, JSON.stringify({
				day: dayKey(now),
				isha: p[5].getTime(),
				fajr: p[0].getTime()
			}));
		} catch {}
		apply();
	}).catch(() => {});
	apply();
	clearInterval(timer);
	timer = window.setInterval(apply, 6e4);
}
function apply() {
	const on = isCalm();
	document.documentElement.classList.toggle("calm", on);
}
//#endregion
export { watchCalm as n, isCalm as t };
