import { t as Capacitor } from "./dist-5ubE-ycm.js";
import { o as timedFetch } from "./net-DhTU2aO1.js";
import { n as inPack, r as loadPackFont } from "./fontPack-Dkz1cOvN.js";
//#region src/data/mushaf.ts
var PAGE_COUNT = 604;
var cached = null;
var loaded = null;
/** The whole layout when it has already arrived (no waiting). */
var peekMushaf = () => loaded;
/** The page each surah's header is on (= `surahStartPage()`), known before the layout has loaded (vite.config.ts). */
var surahFirstPage = (s) => [
	1,
	2,
	50,
	76,
	106,
	128,
	151,
	177,
	187,
	207,
	221,
	235,
	249,
	255,
	262,
	267,
	282,
	293,
	305,
	312,
	322,
	331,
	341,
	349,
	359,
	366,
	376,
	385,
	396,
	404,
	411,
	414,
	417,
	428,
	434,
	440,
	445,
	452,
	458,
	467,
	477,
	483,
	489,
	496,
	498,
	502,
	506,
	511,
	515,
	518,
	520,
	523,
	525,
	528,
	531,
	534,
	537,
	542,
	545,
	548,
	551,
	553,
	554,
	555,
	557,
	560,
	562,
	564,
	566,
	568,
	570,
	572,
	574,
	575,
	577,
	578,
	580,
	582,
	583,
	584,
	586,
	587,
	587,
	589,
	590,
	591,
	591,
	592,
	593,
	594,
	595,
	595,
	596,
	596,
	597,
	597,
	598,
	598,
	599,
	599,
	600,
	600,
	601,
	601,
	601,
	602,
	602,
	602,
	603,
	603,
	603,
	604,
	604,
	604
][s - 1] ?? 1;
/**
* One page of the layout, for the first page the reader draws (speed pass 3, 2026-11-19). The whole layout is ~85 KB
* compressed and ~0.5 MB to read (~50 ms of a slow phone's main thread); the build also writes each page on its own (`data/mushaf/p{N}.json`, ~1 KB:
* the page + `st`, the position within its ayah of each segment's first word), so on a slow connection the page
* shows while the rest comes after it. Falls back to the whole layout (dev server, offline before it was kept).
*/
function loadMushafPage(p, into) {
	const whole = () => loadMushaf().then((m) => ({
		page: m.pages[p - 1],
		segStart: m.segStart
	}));
	if (loaded || false) return whole();
	const early = window.__page;
	const got = early?.p === p && early.d ? early.d : null;
	if (got) early.d = null;
	return (got ?? Promise.resolve(null)).then((d) => d ?? timedFetch(`./data/mushaf/p${p}.json?v=6c4bf3575ee3`, {}, 4e3).then((r) => {
		if (!r.ok) throw new Error(`HTTP ${r.status}`);
		return r.json();
	})).then(({ juz, lines, st }) => {
		const segStart = into ?? /* @__PURE__ */ new WeakMap();
		let i = 0;
		for (const l of lines) if (l[0] !== "h" && l[0] !== "b") for (const seg of l) segStart.set(seg, st[i++] ?? 1);
		if (i !== st.length) throw new Error("page data out of step");
		return {
			page: {
				juz,
				lines
			},
			segStart
		};
	}).catch(whole);
}
function loadMushaf() {
	cached ??= fetch(`./data/mushaf.json?v=6c4bf3575ee3`).then((r) => {
		if (!r.ok) throw new Error(`Could not load mushaf layout (HTTP ${r.status})`);
		return r.json();
	}).then(({ pages }) => {
		if (typeof (pages[2]?.lines.find((l) => l[0] !== "h" && l[0] !== "b"))?.[0]?.[2] !== "string") throw new Error("Mushaf data is out of date — please reload the page");
		const K = 300;
		const first = new Uint16Array(115 * K);
		const count = new Uint16Array(115 * K);
		const last = new Uint16Array(115 * K);
		const header = /* @__PURE__ */ new Uint16Array(116);
		const breaks = /* @__PURE__ */ new Map();
		const segStart = /* @__PURE__ */ new WeakMap();
		const words = (g) => {
			let n = 1, i = -1;
			while ((i = g.indexOf(" ", i + 1)) !== -1) n++;
			return n;
		};
		for (let i = 0; i < pages.length; i++) {
			const p = i + 1;
			for (const line of pages[i].lines) if (line[0] === "h") header[line[1]] = p;
			else if (line[0] !== "b") for (const seg of line) {
				const k = seg[0] * K + seg[1];
				if (!first[k]) first[k] = p;
				const start = count[k] + 1;
				segStart.set(seg, start);
				count[k] = start - 1 + words(seg[2]);
				if (last[k] !== p) {
					last[k] = p;
					const br = breaks.get(k);
					if (br) br.push(start, p);
					else breaks.set(k, [start, p]);
				}
			}
		}
		return {
			pages,
			pageOf: (s, a) => first[s * K + a] || 1,
			surahStartPage: (s) => header[s] || first[s * K + 1] || 1,
			wordPage: (s, a, pos) => {
				const br = breaks.get(s * K + a);
				if (!br) return 1;
				let pg = br[1];
				for (let j = 0; j < br.length; j += 2) if (pos >= br[j]) pg = br[j + 1];
				return pg;
			},
			segStart
		};
	}).then((m) => loaded = m);
	cached.catch(() => cached = null);
	return cached;
}
var fonts = /* @__PURE__ */ new Map();
/** Load the QCF V2 font for a page (family "qcf-p{page}"). */
var pageFontUrl = (page) => `./fonts/qcf-v2/p${page}.woff2`;
var pageFontSource = (page) => `url(${pageFontUrl(page)})`;
/** Whether the page's font is already on this device (always in the app; the service worker's cache on the web). */
async function pageFontKept(page) {
	if (Capacitor.isNativePlatform()) return true;
	return !!await caches.match(new URL(pageFontUrl(page), location.href).href).catch(() => void 0);
}
/** Every page whose font is on this device, in one pass over the caches (604 separate lookups kept a slow phone's main
*  thread busy for a moment each time the whole-mushaf download started or its progress was shown). */
async function keptPageFonts() {
	const kept = /* @__PURE__ */ new Set();
	if (Capacitor.isNativePlatform()) {
		for (let p = 1; p <= 604; p++) kept.add(p);
		return kept;
	}
	const own = new URL(`./fonts/qcf-v2/`, location.href).href;
	try {
		for (const name of await caches.keys()) for (const req of await (await caches.open(name)).keys()) {
			if (!req.url.startsWith(own)) continue;
			const m = /^p(\d+)\.woff2(?:$|\?)/.exec(req.url.slice(own.length));
			if (m) kept.add(Number(m[1]));
		}
	} catch {}
	return kept;
}
/** Download a page's font into the service worker's cache without loading it (the whole-mushaf download). */
async function keepPageFont(page) {
	if (Capacitor.isNativePlatform()) return;
	const res = await fetch(pageFontUrl(page), { priority: "low" });
	if (!res.ok) throw new Error(`page font ${page}: HTTP ${res.status}`);
	await res.arrayBuffer();
}
function loadPageFont(page) {
	const early = window.__pageFont;
	if (!fonts.has(page) && early?.p === page) {
		fonts.set(page, early.f.catch(() => {
			fonts.delete(page);
			return loadPageFont(page);
		}));
		window.__pageFont = void 0;
	}
	if (!fonts.has(page)) {
		if (inPack(page)) {
			fonts.set(page, loadPackFont(page, `qcf-p${page}`));
			return fonts.get(page);
		}
		const p = new FontFace(`qcf-p${page}`, pageFontSource(page), { display: "block" }).load().then((f) => void document.fonts.add(f));
		p.catch(() => fonts.delete(page));
		fonts.set(page, p);
	}
	return fonts.get(page);
}
/**
* Frees the page fonts that `keep` rejects (pages far from the one being read), so a long reading
* session does not hold hundreds of fonts in memory. A freed page loads again from the cache when it
* is opened.
*/
function releasePageFonts(keep) {
	for (const page of [...fonts.keys()]) {
		if (keep(page)) continue;
		fonts.delete(page);
		for (const face of document.fonts) if (face.family.replace(/["']/g, "") === `qcf-p${page}`) document.fonts.delete(face);
	}
}
//#endregion
export { loadMushafPage as a, peekMushaf as c, loadMushaf as i, releasePageFonts as l, keepPageFont as n, loadPageFont as o, keptPageFonts as r, pageFontKept as s, PAGE_COUNT as t, surahFirstPage as u };
