import { t as KIDS_SURAHS } from "./kids-BhSadXWQ.js";
import { t as cachedBytes } from "./audioCache-GWY9_ULC.js";
import { r as qdcSurah } from "./qdc-DUe5GoDI.js";
//#region src/data/kidsAudio.ts
var whole = (url) => cachedBytes(`${url}|all`, async () => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Could not download the recitation (HTTP ${res.status})`);
	return new Uint8Array(await res.arrayBuffer());
});
/** The surah's recording and timings, from the device when kept before. */
async function kidsRecitation(reciter, surah) {
	const qdc = await qdcSurah(reciter, surah);
	const bytes = await whole(qdc.audioUrl);
	noteKept(reciter, surah);
	return {
		qdc,
		src: URL.createObjectURL(new Blob([bytes.slice()], { type: "audio/mpeg" }))
	};
}
/** Keeps every surah of the space for one reciter; reports progress; returns how many failed. */
async function keepAllOffline(reciter, progress) {
	let done = 0;
	let failed = 0;
	for (const s of KIDS_SURAHS) {
		try {
			await whole((await qdcSurah(reciter, s)).audioUrl);
			noteKept(reciter, s);
		} catch {
			failed++;
		}
		progress(++done, KIDS_SURAHS.length);
	}
	return failed;
}
/** Surahs kept per reciter (a note on this device; the bytes are in IndexedDB). */
function keptList() {
	try {
		const v = JSON.parse(localStorage.getItem("kidsKept") ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
function noteKept(reciter, surah) {
	const all = keptList();
	const l = new Set(Array.isArray(all[reciter]) ? all[reciter] : []);
	if (l.has(surah)) return;
	l.add(surah);
	all[reciter] = [...l];
	try {
		localStorage.setItem("kidsKept", JSON.stringify(all));
	} catch {}
}
/** How many surahs of the space have been kept for a reciter. */
var keptCount = (reciter) => (keptList()[reciter] ?? []).filter((s) => KIDS_SURAHS.includes(s)).length;
//#endregion
export { keptCount as n, kidsRecitation as r, keepAllOffline as t };
