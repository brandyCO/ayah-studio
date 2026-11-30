import { n as bookmarks } from "./bookmarks-DzGder6D.js";
import { o as surahText, t as loadMeta } from "./quran-B448pIRj.js";
import { n as loadDaily, r as pick, t as dayNumber } from "./daily-GYgda20i.js";
import { J as thirstyTrees, X as trees } from "./garden-gyDagufg.js";
//#region src/data/myAyah.ts
var DAY = 864e5;
var LONG = 40;
/** A small, steady hash: the same inputs give the same pick all day on every device. */
var mix = (a, b) => {
	let x = a * 2654435761 + b * 40503 >>> 0;
	x ^= x >>> 15;
	x = Math.imul(x, 2246822519) >>> 0;
	x ^= x >>> 13;
	return x >>> 0;
};
/** One ayah of s in [lo, hi], seeded by the day, preferring ayat of ≤ LONG words. */
async function oneOf(s, lo, hi, day) {
	const text = await surahText(s);
	hi = Math.min(hi, text.length);
	lo = Math.max(1, Math.min(lo, hi));
	const all = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
	const short = all.filter((a) => text[a - 1].split(" ").length <= LONG);
	const pool = short.length ? short : [all.reduce((m, a) => text[a - 1].length < text[m - 1].length ? a : m, all[0])];
	return pool[mix(day, s) % pool.length];
}
/** Today's personal ayah, never the same as the shared one. */
async function myAyah(date = /* @__PURE__ */ new Date(), shared) {
	const d = await loadDaily();
	shared ??= pick(d, date);
	const day = dayNumber(d.epoch, date);
	const now = date.getTime();
	const notShared = (s, a) => !(s === shared.s && a >= shared.from && a <= shared.to);
	const tryPick = async (s, lo, hi, why) => {
		const a = await oneOf(s, lo, hi, day);
		if (notShared(s, a)) return {
			s,
			a,
			why
		};
		if (hi > lo) return {
			s,
			a: a < hi ? a + 1 : a - 1,
			why
		};
		return null;
	};
	const meta = await loadMeta();
	const learning = trees().filter((t) => t.learned > 0 && !t.full).sort((a, b) => b.water - a.water)[0];
	if (learning && now - learning.water < 30 * DAY) {
		const r = await tryPick(learning.s, 1, learning.learned, "memorising");
		if (r) return r;
	}
	const due = thirstyTrees(now)[0];
	if (due?.full) {
		const r = await tryPick(due.s, 1, meta[due.s - 1].ayahs, "review");
		if (r) return r;
	}
	let stop = null;
	try {
		stop = JSON.parse(localStorage.getItem("stoppedAt") ?? "null");
	} catch {}
	if (stop && typeof stop.s === "number" && typeof stop.a === "number" && now - stop.at < 14 * DAY && meta[stop.s - 1]) {
		const r = await tryPick(stop.s, stop.a - 9, stop.a, "reading");
		if (r) return r;
	}
	const marks = bookmarks().filter((b) => now - b.at < 30 * DAY && notShared(b.s, b.a));
	if (marks.length) {
		const b = marks[mix(day, 7) % Math.min(marks.length, 5)];
		return {
			s: b.s,
			a: b.a,
			why: "bookmark"
		};
	}
	const n = d.items.length;
	const x = d.items[((day + 1 + mix(day, 3) % (n - 1)) % n + n) % n];
	return {
		s: x.s,
		a: x.from,
		why: "picked"
	};
}
//#endregion
export { myAyah as t };
