import { p as allDays } from "./journey-DH50JNp1.js";
import { A as nextChunk, J as thirstyTrees, Y as tree, d as ayahPlaces, t as CHUNK_SIZES } from "./garden-gyDagufg.js";
//#region src/data/learnPath.ts
var KEY$1 = "learnPath";
function read() {
	try {
		const o = JSON.parse(localStorage.getItem(KEY$1) ?? "null");
		if (!o || typeof o !== "object" || !o.start) return null;
		const st = o.start;
		if (!(st.kind === "amma" || st.kind === "surah" && st.s >= 1 && st.s <= 114 || st.kind === "juz" && st.j >= 1 && st.j <= 30)) return null;
		return {
			start: st,
			chunk: CHUNK_SIZES.includes(o.chunk) ? o.chunk : 1,
			at: Number(o.at) || 0
		};
	} catch {
		return null;
	}
}
var pathSet = () => read() !== null;
var pathStart = () => read()?.start ?? { kind: "amma" };
var pathChunk = () => read()?.chunk ?? 1;
function setPath(start, chunk) {
	try {
		localStorage.setItem(KEY$1, JSON.stringify({
			start,
			chunk,
			at: Date.now()
		}));
	} catch {}
}
/** The surahs in path order. Juz 'Amma: Al-Fatiha, then An-Nas back to An-Naba, then on backwards
*  (the way children and many adults memorise). A chosen surah or juz: from there forwards to An-Nas,
*  then the surahs before it, nearest first. */
function pathOrder(start, juzOf) {
	const all = Array.from({ length: 114 }, (_, i) => i + 1);
	if (start.kind === "amma") return [1, ...all.slice(1).reverse()];
	const s = start.kind === "surah" ? start.s : all.find((x) => juzOf[x - 1] === start.j) ?? all.find((x) => juzOf[x - 1] >= start.j) ?? 114;
	return [...all.slice(s - 1), ...all.slice(0, s - 1).reverse()];
}
/** The path's chests (owner request 2026-11-23, "a series that differs in size, material and quality"): a rhythm
*  of ten that grows richer and gives way to a small one again, so a big chest feels big. Each chest's place in
*  the rhythm comes from its surah and its place in the surah, so neighbours differ and nothing is random. */
var CHEST_RHYTHM = [
	10,
	20,
	10,
	35,
	20,
	60,
	10,
	35,
	20,
	100
];
var chestLight = (s, k) => CHEST_RHYTHM[(s * 3 + k) % CHEST_RHYTHM.length];
var chestId = (s, a) => `lc:${s}:${a}`;
/** Claimed on any day (journey `cl`, synced). */
function claimedEver(id) {
	for (const d of Object.values(allDays())) if (d.cl?.includes(id)) return true;
	return false;
}
var PKEY = "learnPageTasmi";
var SKEY = "learnSimilar";
var readSet = (k) => {
	try {
		return new Set(JSON.parse(localStorage.getItem(k) ?? "[]"));
	} catch {
		return /* @__PURE__ */ new Set();
	}
};
var addTo = (k, v) => {
	const set = readSet(k);
	set.add(v);
	try {
		localStorage.setItem(k, JSON.stringify([...set]));
	} catch {}
	window.dispatchEvent(new Event("garden-changed"));
};
var pageRecited = (p) => readSet(PKEY).has(String(p));
var markPageRecited = (p) => addTo(PKEY, String(p));
var similarSeen = (s, a, b) => readSet(SKEY).has(`${s}:${a}-${b}`);
var markSimilarSeen = (s, a, b) => addTo(SKEY, `${s}:${a}-${b}`);
var simKeys = null;
/** "s:a" of every ayah that has similar ayat elsewhere (public/data/similar.json). */
function loadSimilarKeys() {
	simKeys ??= fetch(`./data/similar.json`).then((r) => r.ok ? r.json() : {}).then((d) => new Set(Object.keys(d))).catch(() => {
		simKeys = null;
		return /* @__PURE__ */ new Set();
	});
	return simKeys;
}
/** The surahs with text on a mushaf page. */
function pageSurahs(mushaf, p) {
	const out = /* @__PURE__ */ new Set();
	for (const line of mushaf.pages[p - 1]?.lines ?? []) {
		if (line[0] === "h" || line[0] === "b") continue;
		for (const [su] of line) out.add(su);
	}
	return [...out];
}
var placesMemo = /* @__PURE__ */ new Map();
var placesOf = (mushaf, s) => {
	let v = placesMemo.get(s);
	if (!v) {
		v = ayahPlaces(mushaf, s);
		placesMemo.set(s, v);
	}
	return v;
};
/** A surah's chunks with its tree's chunk size (the path's for a surah not started). */
function chunksOf(m, mushaf) {
	const size = tree(m.n)?.chunk ?? pathChunk();
	const places = typeof size === "number" ? [] : placesOf(mushaf, m.n);
	const out = [];
	let at = 0;
	for (;;) {
		const c = nextChunk(at, m.ayahs, size, places);
		if (!c) break;
		out.push(c);
		at = c[1];
	}
	return out;
}
/** The units of one surah: its chunk steps (with page, similar-ayat and chest steps between them) in parts
*  of PART_STEPS, then the whole-surah step. */
function unitsOf(m, mushaf, open, ctx) {
	const tr = tree(m.n);
	const learned = tr?.learned ?? 0;
	const full = !!tr?.full;
	const s = m.n;
	const places = ctx ? placesOf(mushaf, s) : [];
	const steps = [];
	const tail = [];
	let lessons = 0, simFrom = 1;
	const chunks = chunksOf(m, mushaf);
	/** Pages whose last ayah of this surah falls in a..b and whose step this surah holds. */
	const pagesEnding = (a, b) => {
		const out = [];
		for (let x = a; x <= b; x++) {
			const p = places[x - 1]?.page;
			if (!p || x < m.ayahs && places[x]?.page === p) continue;
			const last = Math.max(...pageSurahs(mushaf, p).map((su) => ctx.rank.get(su) ?? -1));
			if (ctx.rank.get(s) === last) out.push(p);
		}
		return out;
	};
	for (const range of chunks) {
		steps.push({
			kind: "new",
			s,
			range,
			state: "locked"
		});
		lessons++;
		if (!ctx) continue;
		const pages = pagesEnding(range[0], range[1]);
		const end = range[1] === m.ayahs;
		if (pages.length || end) {
			let any = false;
			for (let x = simFrom; x <= range[1] && !any; x++) any = ctx.similar.has(`${s}:${x}`);
			if (any) steps.push({
				kind: "similar",
				s,
				range: [simFrom, range[1]],
				state: "locked"
			});
			simFrom = range[1] + 1;
		}
		for (const p of pages) (end ? tail : steps).push({
			kind: "page",
			s,
			range: [range[0], range[1]],
			p,
			state: "locked"
		});
		if (lessons % 4 === 0 && !end) steps.push({
			kind: "chest",
			s,
			range,
			state: "locked",
			k: lessons / 4 - 1
		});
	}
	steps.push({
		kind: "whole",
		s,
		range: [1, m.ayahs],
		state: "locked"
	});
	const tailAt = steps.length;
	steps.push(...tail);
	let current = !open;
	for (const [k, st] of steps.entries()) if (full && k < tailAt || (st.kind === "new" ? st.range[1] <= learned : st.kind === "whole" ? full : st.kind === "page" ? pageRecited(st.p) : st.kind === "similar" ? similarSeen(s, st.range[0], st.range[1]) : claimedEver(chestId(s, st.range[1])))) st.state = "done";
	else if (!current) {
		st.state = "current";
		current = true;
	}
	const of = Math.max(1, Math.ceil(lessons / 9));
	const per = Math.ceil(lessons / of);
	const units = Array.from({ length: of }, (_, k) => ({
		s,
		part: k + 1,
		of,
		steps: [],
		last: k === of - 1
	}));
	let seen = 0;
	for (const st of steps) {
		if (st.kind === "new") seen++;
		units[Math.min(of - 1, Math.floor((Math.max(1, seen) - 1) / per))].steps.push(st);
	}
	return units;
}
/** Surahs in path order with where the path stands: index of the first surah not yet held by heart. */
function pathPosition(order) {
	const i = order.findIndex((s) => !tree(s)?.full);
	return i < 0 ? order.length : i;
}
/** Review steps: surahs due for review, the longest waiting first (at most 3 on the path at once). */
var reviewSteps = () => thirstyTrees().slice(0, 3);
var QKEY = "learnQuick";
function startQuick(list) {
	try {
		sessionStorage.setItem(QKEY, JSON.stringify(list));
	} catch {}
}
/** The surah after `s` in the quick tasmi' list (and drops `s`), or 0 at the end. */
function nextQuick(s) {
	try {
		const list = JSON.parse(sessionStorage.getItem(QKEY) ?? "[]").filter((x) => x !== s);
		sessionStorage.setItem(QKEY, JSON.stringify(list));
		return list[0] ?? 0;
	} catch {
		return 0;
	}
}
/** After the whole surah from memory: the surah whose Hifz badge was earned or climbed glows once on the path. */
function noteGrowth(s, from) {
	try {
		sessionStorage.setItem("gardenGrow", `${s}:${from}`);
	} catch {}
}
function takeGrowth() {
	try {
		const [s, from] = (sessionStorage.getItem("gardenGrow") ?? "").split(":").map(Number);
		sessionStorage.removeItem("gardenGrow");
		return s >= 1 && s <= 114 ? {
			s,
			from
		} : null;
	} catch {
		return null;
	}
}
//#endregion
//#region src/data/pageMemory.ts
var KEY = "pageStrength";
var DAYS = [
	1,
	2,
	4,
	8,
	16,
	30
];
var DAY = 864e5;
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
	window.dispatchEvent(new Event("pages-changed"));
}
/** A page was recited: 2 cleanly, 1 with a few slips, 0 not yet. */
function recordPage(p, result, now = Date.now()) {
	const v = load();
	const r = v[p] ?? {
		b: 0,
		at: now,
		n: 0
	};
	r.b = result === 2 ? Math.min(DAYS.length, r.b + 1) : result === 1 ? Math.max(1, r.b) : 1;
	r.at = now;
	r.n++;
	v[p] = r;
	save(v);
}
function recordPages(pages, result) {
	const now = Date.now();
	for (const p of new Set(pages)) recordPage(p, result, now);
}
/** 0..1: how firmly the page is held today (0 = never recited here). */
function strength(p, now = Date.now()) {
	const r = load()[p];
	if (!r) return 0;
	const days = DAYS[Math.max(0, r.b - 1)];
	const since = (now - r.at) / DAY;
	const base = r.b / DAYS.length;
	return Math.max(.05, Math.min(1, base * (since <= days ? 1 : Math.max(.2, 1 - (since - days) / (2 * days)))));
}
function level(p, now = Date.now()) {
	if (!load()[p]) return "none";
	const x = strength(p, now);
	return x >= .6 ? "strong" : x >= .3 ? "fair" : "weak";
}
/** Due for a revision: past its box's interval. */
function due(p, now = Date.now()) {
	const r = load()[p];
	return !!r && (now - r.at) / DAY >= DAYS[Math.max(0, r.b - 1)];
}
var pagesHeld = () => Object.keys(load()).map(Number);
//#endregion
export { unitsOf as C, takeGrowth as S, pathSet as _, recordPages as a, setPath as b, chestLight as c, markSimilarSeen as d, nextQuick as f, pathPosition as g, pathOrder as h, recordPage as i, loadSimilarKeys as l, pathChunk as m, level as n, strength as o, noteGrowth as p, pagesHeld as r, chestId as s, due as t, markPageRecited as u, pathStart as v, startQuick as x, reviewSteps as y };
