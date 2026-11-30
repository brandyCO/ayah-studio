const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./prayer-Cgdhq_zc.js","./prayer-BW3a7PGE.js","./preload-helper-pLTTlFDv.js","./location-BG8lF0Hi.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { et as dayKey, it as readLogAll, o as addDays, p as allDays } from "./journey-DH50JNp1.js";
//#region src/data/rankDay.ts
var FALLBACK_H = 18;
var parse = (k) => {
	const [y, m, d] = k.split("-").map(Number);
	return new Date(y, m - 1, d);
};
var times = null;
var load = () => {
	if (times) return times;
	try {
		times = JSON.parse(localStorage.getItem("maghribAt") ?? "null");
	} catch {}
	return times ??= {
		sig: "",
		at: {}
	};
};
var save = () => {
	try {
		localStorage.setItem("maghribAt", JSON.stringify(times));
	} catch {}
};
/** Maghrib on a local day (from the prayer times worked out ahead, else 18:00). */
function maghribOf(day) {
	const v = load().at[day];
	if (v) return new Date(v);
	const d = parse(day);
	d.setHours(FALLBACK_H, 0, 0, 0);
	return d;
}
/** Works out Maghrib for the days around today from the prayer settings (kept until they change). */
async function refreshMaghrib(now = /* @__PURE__ */ new Date()) {
	try {
		const { prayerDay, prayerSettings } = await __vitePreload(async () => {
			const { prayerDay, prayerSettings } = await import("./prayer-Cgdhq_zc.js");
			return {
				prayerDay,
				prayerSettings
			};
		}, __vite__mapDeps([0,1,2,3,4,5,6,7]), import.meta.url);
		const s = prayerSettings();
		const t = load();
		const sig = s.lat == null ? "" : `${s.lat},${s.lng},${s.method}`;
		if (t.sig !== sig) {
			t.sig = sig;
			t.at = {};
		}
		if (!sig) {
			save();
			return;
		}
		const today = dayKey(now);
		for (let i = -2; i <= 8; i++) {
			const k = addDays(today, i);
			if (t.at[k]) continue;
			const p = await prayerDay(parse(k));
			if (p) t.at[k] = p[4].getTime();
		}
		for (const k of Object.keys(t.at)) if (k < addDays(today, -4)) delete t.at[k];
		save();
	} catch {}
}
/** The Islamic day it is now: after today's Maghrib, tomorrow. */
function rankDay(now = /* @__PURE__ */ new Date()) {
	const k = dayKey(now);
	return now >= maghribOf(k) ? addDays(k, 1) : k;
}
/** The Friday (a local date) whose Maghrib ends the ranked week holding Islamic day `k`. */
var weekFriday = (k = rankDay()) => addDays(k, (5 - parse(k).getDay() + 7) % 7);
/** When this ranked week ends: this week's Friday Maghrib, on this phone's clock. */
var weekEndAt = (now = /* @__PURE__ */ new Date()) => maghribOf(weekFriday(rankDay(now)));
/** Minutes east of UTC (leagues and rivals are made of people on clocks within 2 hours). */
var utcOff = (now = /* @__PURE__ */ new Date()) => -now.getTimezoneOffset();
/** Islamic Friday: from Thursday's Maghrib to Friday's. */
var isRankFriday = (now = /* @__PURE__ */ new Date()) => parse(rankDay(now)).getDay() === 5;
var snaps = null;
var loadSnaps = () => {
	if (snaps) return snaps;
	try {
		snaps = JSON.parse(localStorage.getItem("rankSnap") ?? "{}");
	} catch {
		snaps = {};
	}
	return snaps;
};
function keep(day, t) {
	const s = loadSnaps();
	if (s[day]) return s[day];
	s[day] = t;
	for (const k of Object.keys(s)) if (k < addDays(day, -9)) delete s[k];
	try {
		localStorage.setItem("rankSnap", JSON.stringify(s));
	} catch {}
	return t;
}
/** Islamic day `k` from local days: local k-1 after its Maghrib + local k up to its Maghrib (or so far). */
function islamicTotals(k, local, now = /* @__PURE__ */ new Date()) {
	const prev = addDays(k, -1);
	const a = local(prev), b = local(k);
	const sp = loadSnaps()[prev] ?? keep(prev, a);
	const sk = now >= maghribOf(k) ? loadSnaps()[k] ?? keep(k, b) : b;
	const out = {};
	for (const f of Object.keys(b)) out[f] = Math.max(0, (a[f] ?? 0) - (sp[f] ?? 0)) + (sk[f] ?? 0);
	return out;
}
/** What a local day holds, for Ranks and the weekly goals (all devices combined). */
function dayTotals(k) {
	const d = allDays()[k];
	const adhkar = (d?.ad ? 1 : 0) + (d?.am ? 1 : 0) + (d?.dm?.length ?? 0);
	const dhikr = Object.values(d?.dk ?? {}).reduce((a, b) => a + (b > 0 ? b : 0), 0);
	return {
		pages: readLogAll()[k]?.length ?? 0,
		listen: Math.floor(d?.l ?? 0),
		surahs: d?.s?.length ?? 0,
		reels: d?.r ?? 0,
		lessons: d?.ls ?? 0,
		flawless: d?.lf ?? 0,
		adhkar,
		dhikr,
		nights: d?.dm?.includes("sleep") ? 1 : 0
	};
}
/** One week everywhere (owner decision 2026-11-13, F9): the week's totals by Islamic days, from its Saturday (begun at
*  Friday's Maghrib) to now; it ends at this week's Friday Maghrib, like Ranks. */
function weekTotals(now = /* @__PURE__ */ new Date()) {
	const k = rankDay(now), week = rankWeek(k);
	const tot = Object.fromEntries(Object.keys(dayTotals(k)).map((f) => [f, 0]));
	for (let d = week; d <= k; d = addDays(d, 1)) {
		const v = islamicTotals(d, dayTotals, now);
		for (const f of Object.keys(tot)) tot[f] += v[f] ?? 0;
	}
	return {
		week,
		end: weekEndAt(now),
		tot
	};
}
var timer = 0;
/** Takes the Maghrib snapshot on time while the app is open, and any that are due when it opens again. */
function watchMaghrib(local) {
	const due = () => {
		const now = /* @__PURE__ */ new Date(), today = dayKey(now);
		for (const k of [addDays(today, -1), today]) if (now >= maghribOf(k) && !loadSnaps()[k]) keep(k, local(k));
		clearTimeout(timer);
		const next = maghribOf(today) > now ? maghribOf(today) : maghribOf(addDays(today, 1));
		timer = window.setTimeout(due, Math.min(2 ** 31 - 1, Math.max(1e3, next.getTime() - now.getTime() + 500)));
	};
	refreshMaghrib().then(due);
	due();
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) due();
	});
}
/** The ranked week holding Islamic day `k` (its first day, a Saturday; the bridge week of 9 November began on Monday). */
function rankWeek(k = rankDay()) {
	if (k >= "2026-11-09" && k <= "2026-11-13") return "2026-11-09";
	if (k < "2026-11-09") {
		const d = parse(k).getDay();
		return addDays(k, -((d + 6) % 7));
	}
	return addDays(k, -((parse(k).getDay() + 1) % 7));
}
//#endregion
export { rankDay as a, watchMaghrib as c, maghribOf as i, weekEndAt as l, isRankFriday as n, rankWeek as o, islamicTotals as r, utcOff as s, dayTotals as t, weekTotals as u };
