import { t as Capacitor } from "./dist-5ubE-ycm.js";
import { r as PUBLIC_URL } from "./config-CTbKjme1.js";
import { n as FILES, o as timedFetch } from "./net-DhTU2aO1.js";
import { n as keptBlob } from "./keptAudio-CKcDH_Fk.js";
import { i as covers, m as wordsKey, s as hasAlignedWords } from "./reciters-CcksF1jw.js";
//#region src/data/alignedWords.ts
/** First surah of each word pack: the surahs whose ayah 1 lies in the same juz (checked by pack-words.mjs). */
var WORD_PACKS = [
	1,
	3,
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	12,
	13,
	15,
	17,
	19,
	21,
	23,
	26,
	28,
	30,
	34,
	37,
	40,
	42,
	46,
	52,
	58,
	67,
	78
];
var packOf = (surah) => WORD_PACKS.filter((f) => f <= surah).at(-1);
var pad = (n) => String(n).padStart(3, "0");
var files$1 = /* @__PURE__ */ new Map();
/** The surah's checked word times per ayah number (empty when it has none). */
function alignedWords(r, surah) {
	if (!hasAlignedWords(r, surah)) return Promise.resolve({});
	const url = `./data/words/${wordsKey(r)}/${`p${pad(packOf(surah))}`}.json`;
	if (!files$1.has(url)) {
		const p = wordsFile(url).then((res) => {
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return res.json().then((d) => d);
		});
		p.catch(() => files$1.delete(url));
		files$1.set(url, p);
	}
	return files$1.get(url).then((d) => d[surah] ?? {}).catch(() => ({}));
}
var WORDS_CACHE = "words";
/** Web: the bundled file. Android app: the word times (~34 MB in all) are left out of the APK, so they come
*  from Cloudflare (else the Pages site) on first use and are kept in Cache Storage (newest 1500 juz packs: favourite reciters' too) for offline reels. */
async function wordsFile(path) {
	if (!Capacitor.isNativePlatform()) return fetch(path);
	const url = PUBLIC_URL + path.replace(/^\.\//, "");
	const cache = await caches.open(WORDS_CACHE);
	const hit = await cache.match(url);
	if (hit) return hit;
	const viaFiles = FILES ? await timedFetch(`${FILES}/${path.replace(/^\.\//, "")}`, {}, 1e4).catch(() => null) : null;
	const res = viaFiles?.ok ? viaFiles : await fetch(url);
	if (!res.ok) return res;
	await cache.put(url, res.clone());
	const keys = await cache.keys();
	for (const k of keys.slice(0, Math.max(0, keys.length - 1500))) await cache.delete(k);
	return res;
}
//#endregion
//#region src/data/mp3quran.ts
var files = /* @__PURE__ */ new Map();
function checked(read) {
	if (!files.has(read)) {
		const p = fetch(`./data/mp3quran/${read}.json`).then((r) => {
			if (!r.ok) throw new Error(`HTTP ${r.status}`);
			return r.json();
		});
		p.catch(() => files.delete(read));
		files.set(read, p);
	}
	return files.get(read);
}
var sizes = /* @__PURE__ */ new Map();
/** The file's size now (null when it cannot be told, e.g. offline: the cached bytes are then used; -1 when
*  mp3quran redirects it to another reciter's folder, as it does for surahs a reciter lacks). */
function sizeOf(url) {
	if (!sizes.has(url)) sizes.set(url, keptBlob(url).then((k) => k ? k.size : fetch(url, { method: "HEAD" }).then((r) => {
		if (!url.includes("archive.org/") && r.url && r.url.slice(0, r.url.lastIndexOf("/")) !== url.slice(0, url.lastIndexOf("/"))) return -1;
		const n = Number(r.headers.get("Content-Length"));
		return r.ok && n > 0 ? n : null;
	}, () => null)));
	return sizes.get(url);
}
/** The selected ayat include a boundary the check could not verify. */
var UncheckedRange = class extends Error {};
/** Whether ayat from..to of the surah can be cut from this reciter's verified recording. */
async function mp3quranRange(r, surah, from, to) {
	if (!r.mp3quran || !covers(r, surah)) return false;
	const s = (await checked(r.mp3quran.read)).surahs[String(surah)];
	const c = s && cuts(s);
	return !!c && to < c.length && c.slice(from - 1, to + 1).every((x) => x !== null);
}
/** The cuts, with an unknown one (no pause: two ayat in one breath) taken from where the alignment heard the
*  next ayah's first word (`l`, scripts/make-listen-starts.py): a cut between two words, never inside one. */
var cuts = (s) => s.c.map((x, i) => x ?? s.l?.[String(i + 1)] ?? null);
/** `listen`: an unknown end of the last ayah is the end of the file (Listen plays on to it). */
async function mp3quranSurah(r, surah, listen = false) {
	if (!r.mp3quran || !covers(r, surah)) throw new Error(`No verified recording of surah ${surah} for ${r.name}`);
	const data = await checked(r.mp3quran.read);
	const s = data.surahs[String(surah)];
	if (!s) throw new Error(`No verified recording of surah ${surah} for ${r.name}`);
	const audioUrl = s.url ?? `${data.folder}${String(surah).padStart(3, "0")}.mp3`;
	const size = await sizeOf(audioUrl);
	if (size !== null && size !== s.size) throw new Error(`The recording of surah ${surah} changed since it was checked`);
	const words = await alignedWords(r, surah);
	const timings = /* @__PURE__ */ new Map();
	const c = cuts(s).map((x, i) => x ?? (listen && i === s.c.length - 1 ? 1e9 : null));
	for (let k = 1; k < c.length; k++) {
		const a = c[k - 1], b = c[k];
		if (a !== null && b !== null) timings.set(`${surah}:${k}`, {
			verse_key: `${surah}:${k}`,
			timestamp_from: a,
			timestamp_to: b,
			segments: words[k]
		});
	}
	return {
		audioUrl,
		timings,
		fileDuration: s.vbr ?? null,
		seek: s.seek
	};
}
/** File size (bytes) of each verified surah recording, for download estimates. */
async function mp3quranSizes(r) {
	if (!r.mp3quran) return {};
	const out = {};
	for (const [k, s] of Object.entries((await checked(r.mp3quran.read)).surahs)) out[k] = s.size;
	return out;
}
/** A file to preview the voice from (the reciter picker's ▶): Al-Fatiha when checked, else the first surah
*  that is; played from its start (isti'adha / Bismillah / ayah 1). */
async function mp3quranSample(r) {
	if (!r.mp3quran) return null;
	const data = await checked(r.mp3quran.read);
	const keys = Object.keys(data.surahs).map(Number).filter((s) => covers(r, s)).sort((a, b) => a - b);
	if (!keys.length) return null;
	const s = keys[0];
	return data.surahs[String(s)].url ?? `${data.folder}${String(s).padStart(3, "0")}.mp3`;
}
//#endregion
export { mp3quranSurah as a, mp3quranSizes as i, mp3quranRange as n, alignedWords as o, mp3quranSample as r, UncheckedRange as t };
