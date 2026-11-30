//#region src/data/kids.ts
/** The surahs of the space, in path order: Al-Fatiha, then Juz 'Amma from An-Nas back to An-Naba. */
var KIDS_SURAHS = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)];
var isKidsSurah = (s) => KIDS_SURAHS.includes(s);
var DEFAULTS = {
	name: "",
	reciter: null,
	speed: 1,
	repeats: 1,
	translation: true
};
function read(key, fallback) {
	try {
		const v = localStorage.getItem(key);
		return v === null ? fallback : JSON.parse(v);
	} catch {
		return fallback;
	}
}
function write(key, v) {
	try {
		localStorage.setItem(key, JSON.stringify(v));
	} catch {}
	window.dispatchEvent(new Event("kids-changed"));
}
/** The space is on: the app opens in it and only the parent gate leads out. */
var kidsOn = () => read("kidsOn", false) === true;
var setKidsOn = (on) => write("kidsOn", on);
/** The parent finished the first-time setup. */
var kidsSetUp = () => read("kidsSetUp", false) === true;
function kidsSettings() {
	const v = read("kidsSettings", {});
	const o = v && typeof v === "object" ? v : {};
	return {
		name: typeof o.name === "string" ? o.name.slice(0, 24) : DEFAULTS.name,
		reciter: Number.isInteger(o.reciter) && o.reciter > 0 ? o.reciter : null,
		speed: o.speed === .75 ? .75 : 1,
		repeats: o.repeats === 3 ? 3 : 1,
		translation: typeof o.translation === "boolean" ? o.translation : DEFAULTS.translation
	};
}
function setKidsSettings(patch) {
	const next = {
		...kidsSettings(),
		...patch
	};
	next.name = cleanName(next.name);
	write("kidsSettings", next);
	write("kidsSetUp", true);
}
/** A name as typed: no line breaks or control characters, single spaces, ≤ 24 characters. */
var cleanName = (s) => s.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 24);
/** Learned surahs (their lanterns are lit): surah → when (ms). */
function learned() {
	const v = read("kidsLearned", {});
	const out = {};
	if (v && typeof v === "object") {
		for (const [k, t] of Object.entries(v)) if (isKidsSurah(Number(k)) && typeof t === "number") out[Number(k)] = t;
	}
	return out;
}
function setLearned(s, on) {
	if (!isKidsSurah(s)) return;
	const all = learned();
	if (on) all[s] = all[s] ?? Date.now();
	else delete all[s];
	write("kidsLearned", all);
}
/** One-time pass through the space's router guard (the parent opened the editor from the space). */
function grantPass(hash) {
	try {
		sessionStorage.setItem("kidsPass", hash);
	} catch {}
}
function usePass(hash) {
	try {
		const p = sessionStorage.getItem("kidsPass");
		return !!p && hash.startsWith(p);
	} catch {
		return false;
	}
}
function clearPass() {
	try {
		sessionStorage.removeItem("kidsPass");
	} catch {}
}
//#endregion
export { isKidsSurah as a, kidsSettings as c, setKidsSettings as d, setLearned as f, grantPass as i, learned as l, cleanName as n, kidsOn as o, usePass as p, clearPass as r, kidsSetUp as s, KIDS_SURAHS as t, setKidsOn as u };
