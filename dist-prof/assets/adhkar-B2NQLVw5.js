const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./prayer-Cgdhq_zc.js","./prayer-BW3a7PGE.js","./preload-helper-pLTTlFDv.js","./location-BG8lF0Hi.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/data/adhkar.ts
/** How many adhkar each session has (checked against the data when it loads). */
var ADHKAR_TOTAL = {
	s: 25,
	m: 23
};
var data = null;
function loadAdhkar() {
	data ??= fetch(`./data/adhkar.json?v=6c4bf3575ee3`).then((r) => {
		if (!r.ok) throw new Error(`adhkar.json HTTP ${r.status}`);
		return r.json();
	}).then((d) => d.items);
	data.catch(() => {
		data = null;
	});
	return data;
}
var sessionList = (all, p) => all.filter((x) => x.when.includes(p));
var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function progress() {
	try {
		const v = JSON.parse(localStorage.getItem("adhkarProgress") ?? "null");
		if (v && v.day === dayKey()) return {
			day: v.day,
			c: v.c ?? {
				s: v.s ?? {},
				m: v.m ?? {}
			},
			at: v.at ?? {},
			f: v.f ?? {}
		};
	} catch {}
	return {
		day: dayKey(),
		c: {},
		at: {},
		f: {}
	};
}
function saveProgress(p) {
	try {
		localStorage.setItem("adhkarProgress", JSON.stringify(p));
	} catch {}
}
var saidCount = (p, id) => progress().c[p]?.[id] ?? 0;
/** Adhkar said in full today. */
var finishedCount = (p) => progress().f[p]?.length ?? 0;
/** Ids said in full today in a session. */
var finishedIds = (p) => progress().f[p] ?? [];
/** One more (or one fewer) time said; returns the new count. `count` overrides the dhikr's own. */
function say(p, d, n = 1, count = d.count) {
	const pr = progress();
	const c = pr.c[p] ??= {};
	const v = Math.max(0, Math.min(count, (c[d.id] ?? 0) + n));
	if (v) c[d.id] = v;
	else delete c[d.id];
	const f = new Set(pr.f[p] ?? []);
	if (v >= count) f.add(d.id);
	else f.delete(d.id);
	pr.f[p] = [...f];
	saveProgress(pr);
	return v;
}
/** Where the user was (to pick up there). */
var lastAt = (p) => progress().at[p];
function setLastAt(p, id) {
	const pr = progress();
	pr.at[p] = id;
	saveProgress(pr);
}
var FALLBACK_HOUR = 15;
/** Today's Asr time (kept from the prayer times; 15:00 without a location). */
function eveningFrom(now = /* @__PURE__ */ new Date()) {
	try {
		const v = JSON.parse(localStorage.getItem("asrToday") ?? "null");
		if (v && v.day === dayKey(now)) return new Date(v.at);
	} catch {}
	const d = new Date(now);
	d.setHours(FALLBACK_HOUR, 0, 0, 0);
	return d;
}
var eveningOpen = (now = /* @__PURE__ */ new Date()) => now >= eveningFrom(now);
/** Works out today's Asr from the prayer settings; a change repaints the goals. */
async function refreshAsr(now = /* @__PURE__ */ new Date()) {
	try {
		const { prayerDay, prayerSettings } = await __vitePreload(async () => {
			const { prayerDay, prayerSettings } = await import("./prayer-Cgdhq_zc.js");
			return {
				prayerDay,
				prayerSettings
			};
		}, __vite__mapDeps([0,1,2,3,4,5,6,7]), import.meta.url);
		if (prayerSettings().lat == null) return;
		const asr = (await prayerDay(now))?.[3];
		if (!asr) return;
		const before = eveningFrom(now).getTime();
		localStorage.setItem("asrToday", JSON.stringify({
			day: dayKey(now),
			at: asr.getTime()
		}));
		if (before !== asr.getTime()) window.dispatchEvent(new Event("journey-changed"));
	} catch {}
}
/** Light for one dhikr said in full (the goal itself gives its own when claimed). */
var dhikrLight = (count) => count >= 100 ? 10 : count >= 7 ? 5 : count >= 3 ? 3 : 2;
//#endregion
export { finishedCount as a, loadAdhkar as c, say as d, sessionList as f, eveningOpen as i, refreshAsr as l, dhikrLight as n, finishedIds as o, setLastAt as p, eveningFrom as r, lastAt as s, ADHKAR_TOTAL as t, saidCount as u };
