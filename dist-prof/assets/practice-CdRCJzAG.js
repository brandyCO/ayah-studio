import { Y as tree } from "./garden-gyDagufg.js";
import { o as strength, r as pagesHeld, t as due } from "./pageMemory-DGn4cd_8.js";
//#region src/data/weakWords.ts
var KEY = "learnWeak";
function load() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
function save(v) {
	try {
		localStorage.setItem(KEY, JSON.stringify(v));
	} catch {}
}
/** A word was missed: it comes back with a hint until it is got right twice. */
function markWeak(s, a, i) {
	const v = load();
	const k = `${s}:${a}:${i}`;
	v[k] = {
		n: Math.min(3, (v[k]?.n ?? 0) + 2),
		at: Date.now()
	};
	const keys = Object.keys(v);
	if (keys.length > 600) for (const old of keys.sort((x, y) => v[x].at - v[y].at).slice(0, keys.length - 600)) delete v[old];
	save(v);
}
/** A word was got right: one step closer to leaving the weak list. */
function markStrong(s, a, i) {
	const v = load();
	const k = `${s}:${a}:${i}`;
	if (!v[k]) return;
	if (--v[k].n <= 0) delete v[k];
	save(v);
}
/** The weak words of a surah, inside ayat a..b when given, as [ayah, word index]. */
function weakWords(s, from = 1, to = Infinity) {
	return Object.keys(load()).map((k) => k.split(":").map(Number)).filter(([x, a]) => x === s && a >= from && a <= to).map(([, a, i]) => [a, i]);
}
/** How many weak words each surah holds. */
function weakCounts() {
	const out = /* @__PURE__ */ new Map();
	for (const k of Object.keys(load())) {
		const s = Number(k.split(":")[0]);
		if (s) out.set(s, (out.get(s) ?? 0) + 1);
	}
	return out;
}
//#endregion
//#region src/data/practice.ts
/** The best thing to practise now, or null when nothing needs it. */
function practiceTarget(skip) {
	let best = 0, bs = 0;
	for (const [s, n] of weakCounts()) {
		if (s === skip) continue;
		const t = tree(s);
		if (!t || t.learned <= 0 && !t.full) continue;
		if (n > best) {
			best = n;
			bs = s;
		}
	}
	if (bs) return {
		kind: "words",
		s: bs,
		n: best,
		href: `#/learn/${bs}/practice`
	};
	const now = Date.now();
	const pages = pagesHeld().filter((p) => due(p, now)).sort((a, b) => strength(a, now) - strength(b, now));
	if (pages.length) return {
		kind: "page",
		p: pages[0],
		href: `#/learn/page/${pages[0]}`
	};
	return null;
}
/** The ayat to practise in surah s: a window of ≤ 4 ayat around its weak words, inside what was learned. */
function practiceRange(s, ayahs) {
	const t = tree(s);
	const top = t?.full ? ayahs : Math.max(1, Math.min(ayahs, t?.learned ?? ayahs));
	const ws = weakWords(s, 1, top).map(([a]) => a);
	if (!ws.length) return [1, Math.min(top, 4)];
	const counts = /* @__PURE__ */ new Map();
	for (const a of ws) counts.set(a, (counts.get(a) ?? 0) + 1);
	let bestA = ws[0], bestN = -1;
	for (const a of new Set(ws)) {
		let n = 0;
		for (let x = a; x < a + 4; x++) n += counts.get(x) ?? 0;
		if (n > bestN) {
			bestN = n;
			bestA = a;
		}
	}
	return [bestA, Math.min(top, bestA + 3)];
}
//#endregion
export { weakWords as a, markWeak as i, practiceTarget as n, markStrong as r, practiceRange as t };
