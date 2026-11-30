import { r as translationFile, t as currentTranslation } from "./translations-B1_eCan4.js";
//#region src/data/quran.ts
var base = "./";
var cache = /* @__PURE__ */ new Map();
function load(file) {
	if (!cache.has(file)) {
		const p = fetch(`${base}data/${file}?v=6c4bf3575ee3`).then((r) => {
			if (!r.ok) throw new Error(`Could not load ${file} (HTTP ${r.status})`);
			return r.json();
		});
		p.catch(() => cache.delete(file));
		cache.set(file, p);
	}
	return cache.get(file);
}
var loadMeta = () => load("meta.json");
/** Tajweed colour ranges of a surah's ayat (src/engine/tajweed.ts parses them); loaded on first use. */
async function surahTajweed(n) {
	const d = await load("tajweed.json");
	const meta = (await loadMeta())[n - 1];
	return Array.from({ length: meta.ayahs }, (_, i) => d.ayat[`${n}:${i + 1}`]);
}
async function surahText(n) {
	return (await load("quran-uthmani.json")).surahs[n - 1];
}
/** The translation of a surah, per ayah: the chosen one (src/data/translations.ts) unless `id` is given. */
async function surahTranslation(n, id = currentTranslation()) {
	return (await load(translationFile(id))).surahs[n - 1];
}
async function surahMeta(n) {
	const s = (await loadMeta())[n - 1];
	if (!s) throw new Error(`No surah ${n}`);
	return s;
}
var reference = (s, from, to = from) => `${s.en} · ${s.n}:${from}${to > from ? `–${to}` : ""}`;
/** Quran.com word positions (QDC segment indices) → our word indices, where they differ (word-map.json). */
var loadWordMap = () => load("word-map.json").then((d) => d.map);
/** Quran.com English word-by-word meanings, "a|b|…" per Quran.com word position (en-wbw.json). */
async function surahWordMeanings(n) {
	return (await load("en-wbw.json")).surahs[n - 1];
}
//#endregion
export { surahTajweed as a, surahWordMeanings as c, surahMeta as i, loadWordMap as n, surahText as o, reference as r, surahTranslation as s, loadMeta as t };
