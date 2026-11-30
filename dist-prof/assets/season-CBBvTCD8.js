import { c as ramadanSettings, h as hijriDate, o as ramadanData, s as ramadanNow } from "./ramadan-CWNyozOs.js";
import { et as dayKey, it as readLogAll, p as allDays } from "./journey-DH50JNp1.js";
//#region src/data/season.ts
var DAY = 864e5;
var hijriOf = (d) => hijriDate(d);
var cache = null;
/** Local midnight that begins 1 Ramadan next (with the user's shift), and its hijri year. */
function nextRamadan(now = /* @__PURE__ */ new Date()) {
	const key = `${now.toDateString()}|${ramadanSettings().shift}`;
	if (cache?.day === key) return cache;
	const shift = ramadanSettings().shift;
	const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
	let found = {
		start: null,
		year: 0
	};
	for (let i = 1; i <= 360; i++) {
		const noon = new Date(base.getTime() + i * DAY);
		const h = hijriOf(/* @__PURE__ */ new Date(noon.getTime() - shift * DAY));
		if (!h) break;
		if (h.month === 9 && h.day === 1) {
			found = {
				start: new Date(noon.getFullYear(), noon.getMonth(), noon.getDate()),
				year: h.year
			};
			break;
		}
	}
	cache = {
		day: key,
		...found
	};
	return found;
}
function seasonState(at = /* @__PURE__ */ new Date()) {
	const now = ramadanNow(at);
	if (now.day) return {
		phase: "open",
		now,
		start: null,
		year: now.year
	};
	if (now.eid) return {
		phase: "eid",
		now,
		start: null,
		year: now.year
	};
	const n = nextRamadan(at);
	return {
		phase: "soon",
		now,
		start: n.start,
		year: n.year
	};
}
/** Days, hours, minutes and seconds until `start`. */
function countdown(start, at = Date.now()) {
	const ms = Math.max(0, start.getTime() - at);
	const t = Math.floor(ms / 1e3);
	return {
		d: Math.floor(t / 86400),
		h: Math.floor(t % 86400 / 3600),
		m: Math.floor(t % 3600 / 60),
		s: t % 60,
		ms
	};
}
/** Whole days left (the day before = 1). */
function daysLeft(start, at = /* @__PURE__ */ new Date()) {
	const today = new Date(at.getFullYear(), at.getMonth(), at.getDate());
	return Math.round((start.getTime() - today.getTime()) / DAY);
}
/** First page of each juz in the Madinah mushaf (604 pages): juz 1 = 1–21, then 20 pages each, juz 30 = 582–604. */
var juzStart = (j) => j === 1 ? 1 : 20 * j - 18;
var juzEnd = (j) => j === 30 ? 604 : juzStart(j + 1) - 1;
/** How much of each juz (0–1) is read in the current Khatm. */
function juzFill(read) {
	const set = new Set(read);
	return Array.from({ length: 30 }, (_, i) => {
		const j = i + 1, a = juzStart(j), b = juzEnd(j);
		let n = 0;
		for (let p = a; p <= b; p++) if (set.has(p)) n++;
		return n / (b - a + 1);
	});
}
function seasonBadges(d = ramadanData()) {
	const days = d.days.length;
	const nights = d.days.filter((x) => x >= 21).length;
	const pages = d.khatms * 604 + d.read.length;
	const b = (id, have, need) => ({
		id,
		have: Math.min(have, need),
		need,
		earned: have >= need
	});
	return [
		b("first", Math.max(days, pages ? 1 : 0), 1),
		b("ten", days, 10),
		b("khatm", d.khatms, 1),
		b("nights", nights, 5)
	];
}
var q = (...p) => p.map(([k, need]) => ({
	k,
	need
}));
var NIGHT_QUESTS = {
	21: q(["pages", 10], ["dhikr", 100]),
	22: q(["listen", 15]),
	23: q(["pages", 10], ["evening", 1]),
	24: q(["dhikr", 100]),
	25: q(["listen", 20], ["dhikr", 100]),
	26: q(["pages", 5]),
	27: q(["pages", 10], ["listen", 15], ["dhikr", 100]),
	28: q(["evening", 1]),
	29: q(["pages", 10], ["evening", 1]),
	30: q(["pages", 5])
};
/** Light in a kept night's chest: 20, odd nights 40, the 27th 60. */
var nightLight = (n) => n === 27 ? 60 : n % 2 ? 40 : 20;
var nightClaimId = (year, n) => `qn:${year}:${n}`;
function haveOn(k, task) {
	const d = allDays()[k];
	if (task === "pages") return readLogAll()[k]?.length ?? 0;
	if (task === "listen") return Math.floor((d?.l ?? 0) / 60);
	if (task === "dhikr") return Object.values(d?.dk ?? {}).reduce((a, b) => a + b, 0);
	return d?.am ? 1 : 0;
}
/** The ten nights of this Ramadan (or the one just ended, on Eid), with each quest's progress. */
function lastTen(at = /* @__PURE__ */ new Date()) {
	const now = ramadanNow(at);
	const year = now.year;
	const dayOf = {};
	for (let i = 0; i <= 14; i++) {
		const d = new Date(at.getFullYear(), at.getMonth(), at.getDate() - i, 12);
		const r = ramadanNow(d);
		if (r.day && r.day >= 21 && r.year === year && !dayOf[r.day]) dayOf[r.day] = dayKey(d);
	}
	const claims = /* @__PURE__ */ new Set();
	for (const k of Object.values(dayOf)) for (const c of allDays()[k]?.cl ?? []) claims.add(c);
	const today = dayKey(at);
	for (const c of allDays()[today]?.cl ?? []) claims.add(c);
	const tonight = now.day && now.day >= 21 ? now.day : null;
	const length = now.day ? now.length : 30;
	const nights = [];
	for (let n = 21; n <= 30; n++) {
		const k = dayOf[n];
		const parts = NIGHT_QUESTS[n].map((p) => ({
			...p,
			have: k ? Math.min(p.need, haveOn(k, p.k)) : 0
		}));
		const claimed = claims.has(nightClaimId(year, n));
		const when = tonight === n ? "now" : tonight && n < tonight || now.eid ? "past" : "soon";
		nights.push({
			n,
			odd: n % 2 === 1,
			when,
			parts,
			done: claimed || !!k && parts.every((p) => p.have >= p.need),
			claimed,
			light: nightLight(n)
		});
	}
	return {
		year,
		tonight,
		length,
		nights,
		kept: nights.filter((x) => x.done).length
	};
}
/** Last-ten nights kept this Ramadan (for the Night of Qadr piece). */
var nightsKept = (at = /* @__PURE__ */ new Date()) => lastTen(at).kept;
var SEEN = "seasonTeaser";
var teaserSeen = () => {
	try {
		return !!localStorage.getItem(SEEN);
	} catch {
		return true;
	}
};
var setTeaserSeen = () => {
	try {
		localStorage.setItem(SEEN, String(Date.now()));
	} catch {}
};
//#endregion
export { lastTen as a, nightsKept as c, setTeaserSeen as d, teaserSeen as f, juzStart as i, seasonBadges as l, daysLeft as n, nextRamadan as o, juzFill as r, nightClaimId as s, countdown as t, seasonState as u };
