import { h as surahMeaning } from "./i18n-BgKUMknB.js";
import { t as currentTranslation } from "./translations-B1_eCan4.js";
import { o as surahText, s as surahTranslation, t as loadMeta } from "./quran-B448pIRj.js";
import { i as fold, r as findFolded } from "./reflections-D7XloZq0.js";
//#region src/data/search.ts
var base = "./";
var divisions = null;
/** public/data/divisions.json (scripts/fetch-divisions.mjs). */
function loadDivisions() {
	divisions ??= fetch(`${base}data/divisions.json?v=6c4bf3575ee3`).then((r) => {
		if (!r.ok) throw new Error(`Could not load juz data (HTTP ${r.status})`);
		return r.json();
	});
	divisions.catch(() => divisions = null);
	return divisions;
}
/** The juz (1–30) and quarter (1–240) that surah:ayah falls in. */
function divisionOf(d, s, a) {
	const at = (list) => {
		let i = 0;
		while (i + 1 < list.length && (list[i + 1][0] < s || list[i + 1][0] === s && list[i + 1][1] <= a)) i++;
		return i + 1;
	};
	return {
		juz: at(d.juz),
		quarter: at(d.quarters)
	};
}
var ARABIC = /[؀-ۿ]/;
var isArabic = (q) => ARABIC.test(q);
/** Two foldings of an Arabic word: dagger alif dropped (الرحمن) and written out (الكتاب). */
function foldAr(w, dagger) {
	return w.replace(/ٰ/g, dagger).normalize("NFD").replace(/[\p{M}ـۥۦ۞۩٠-٩۰-۹]/gu, "").replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
}
/** The query's folding (the user's own spelling; harakat allowed). */
var foldQuery = (q) => foldAr(q, "").replace(/\s+/g, " ").trim();
var arIndex = null;
function arabicIndex(meta) {
	arIndex ??= Promise.all(meta.map((m) => surahText(m.n))).then((surahs) => ({ ayat: surahs.map((ayat) => ayat.map((text) => {
		const words = text.split(" ");
		return {
			words,
			forms: ["", "ا"].map((d) => {
				const starts = [];
				let joined = "";
				for (const w of words) {
					if (joined) joined += " ";
					starts.push(joined.length);
					joined += foldAr(w, d);
				}
				return {
					text: joined,
					starts
				};
			})
		};
	})) }));
	arIndex.catch(() => arIndex = null);
	return arIndex;
}
/** Every ayah whose Arabic contains `q` (letters only; across word breaks too). */
async function searchArabic(q) {
	const fq = foldQuery(q);
	if (fq.replace(/ /g, "").length < 2) return [];
	const idx = await arabicIndex(await loadMeta());
	const hits = [];
	idx.ayat.forEach((ayat, si) => ayat.forEach((ay, ai) => {
		for (const f of ay.forms) {
			const k = f.text.indexOf(fq);
			if (k < 0) continue;
			const words = /* @__PURE__ */ new Set();
			let from = k;
			while (from >= 0) {
				const end = from + fq.length;
				f.starts.forEach((st, wi) => {
					const wEnd = wi + 1 < f.starts.length ? f.starts[wi + 1] - 1 : f.text.length;
					if (st < end && wEnd > from) words.add(wi);
				});
				from = f.text.indexOf(fq, from + 1);
			}
			hits.push({
				s: si + 1,
				a: ai + 1,
				words
			});
			break;
		}
	}));
	return hits;
}
/** Every ayah whose translation (the chosen one) contains `q` (case and accents ignored). */
async function searchTranslation(q, id = currentTranslation()) {
	const fq = fold(q.trim());
	const texts = /* @__PURE__ */ new Map();
	if (fq.length < 3) return {
		hits: [],
		texts
	};
	const meta = await loadMeta();
	const surahs = await Promise.all(meta.map((m) => surahTranslation(m.n, id)));
	const hits = [];
	surahs.forEach((ayat, si) => ayat.forEach((text, ai) => {
		const r = findFolded(text, fq);
		if (!r) return;
		hits.push({
			s: si + 1,
			a: ai + 1,
			range: r
		});
		texts.set(`${si + 1}:${ai + 1}`, text);
	}));
	return {
		hits,
		texts
	};
}
var digits = (q) => q.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
/** Loose surah-name matching so "baqarah", "Al Baqara" and "البقرة" all find Al-Baqara. */
var normName = (s) => s.toLowerCase().replace(/[^a-z]/g, "").replace(/aa/g, "a").replace(/ii|ee/g, "i").replace(/uu|oo/g, "u").replace(/ah$/, "a");
var normArName = (s) => foldQuery(s).replace(/^سوره /, "").replace(/^ال/, "").replace(/ /g, "");
/** Surahs whose name matches `q` (number, English, meaning or Arabic). */
function matchSurahs(meta, q) {
	const t = digits(q.trim());
	if (!t) return meta;
	if (/^\d+$/.test(t)) return meta.filter((s) => String(s.n) === t);
	if (isArabic(t)) {
		const qa = normArName(t);
		return qa ? meta.filter((s) => normArName(s.ar).includes(qa)) : [];
	}
	const qn = normName(t);
	return qn ? meta.filter((s) => normName(s.en).includes(qn) || normName(s.tr).includes(qn) || normName(surahMeaning(s)).includes(qn)) : [];
}
/** Where a typed reference leads: "2:255", "2 255", "baqara 255", "juz 5", "hizb 3", "page 50". */
function parseJump(meta, q) {
	const t = digits(q.trim().toLowerCase()).replace(/\s+/g, " ");
	let m = /^(?:juz'?|juzz|para|parah|جزء|الجزء|ج) ?(\d{1,2})$/.exec(t);
	if (m) return +m[1] >= 1 && +m[1] <= 30 ? {
		kind: "juz",
		n: +m[1]
	} : null;
	m = /^(?:hizb|حزب|الحزب) ?(\d{1,2})$/.exec(t);
	if (m) return +m[1] >= 1 && +m[1] <= 60 ? {
		kind: "hizb",
		n: +m[1]
	} : null;
	m = /^(?:page|pg|p|صفحة|الصفحة|ص) ?(\d{1,3})$/.exec(t);
	if (m) return +m[1] >= 1 && +m[1] <= 604 ? {
		kind: "page",
		n: +m[1]
	} : null;
	m = /^(\d{1,3}) ?[:.,/ ] ?(\d{1,3})$/.exec(t);
	if (m) {
		const s = meta[+m[1] - 1];
		return s && +m[2] >= 1 && +m[2] <= s.ayahs ? {
			kind: "ayah",
			s: s.n,
			a: +m[2]
		} : null;
	}
	m = /^(.+?) ?[: ] ?(\d{1,3})$/.exec(t);
	if (m) {
		const found = matchSurahs(meta, m[1]);
		const s = found.length === 1 ? found[0] : found.find((x) => normName(x.en) === normName(m[1]));
		return s && +m[2] >= 1 && +m[2] <= s.ayahs ? {
			kind: "ayah",
			s: s.n,
			a: +m[2]
		} : null;
	}
	return null;
}
//#endregion
export { matchSurahs as a, searchArabic as c, loadDivisions as i, searchTranslation as l, foldQuery as n, normName as o, isArabic as r, parseJump as s, divisionOf as t };
