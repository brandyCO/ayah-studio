import { r as tx$1 } from "./db-DtrGoKOh.js";
import { r as installId, t as EDGE } from "./net-DhTU2aO1.js";
import { a as isBackground, c as registerBackground, d as Input, f as CanvasSink, l as unregisterBackground, m as BlobSource, p as ALL_FORMATS } from "./backgrounds-CrMKRQV1.js";
import { c as currentMood, i as MOODS, s as applyMood } from "./moods-BsV8bdyk.js";
//#region src/engine/styles.ts
var STYLES = [
	{
		id: "gold-words",
		label: "Gold words",
		scene: "night",
		mood: "night",
		textMode: "ayah",
		highlight: true,
		hl: "#f2c46b",
		grain: true,
		vignette: true
	},
	{
		id: "dawn-clouds",
		label: "Dawn clouds",
		scene: "kid-clouds",
		mood: "dawn",
		textMode: "ayah",
		highlight: true,
		hl: "#f2c98a",
		grain: false,
		vignette: true
	},
	{
		id: "starfield",
		label: "Starfield",
		scene: "night",
		mood: "night",
		textMode: "line",
		highlight: true,
		hl: "#f8e7b9",
		grain: false,
		vignette: true
	},
	{
		id: "lanterns",
		label: "Lanterns",
		scene: "motes",
		mood: "gold",
		textMode: "ayah",
		highlight: true,
		hl: "#f8e7b9",
		grain: true,
		vignette: true
	},
	{
		id: "desert-dusk",
		label: "Desert dusk",
		scene: "dunes",
		mood: "dusk",
		textMode: "ayah",
		highlight: true,
		hl: "#f2c98a",
		grain: true,
		vignette: true
	},
	{
		id: "mist-film",
		label: "Mist film",
		scene: "mist",
		mood: "serene",
		textMode: "line",
		highlight: false,
		hl: "#f2c46b",
		grain: true,
		vignette: true
	},
	{
		id: "minimal",
		label: "Minimal",
		scene: "charcoal",
		mood: "minimal",
		textMode: "words",
		highlight: false,
		hl: "#f2c46b",
		grain: false,
		vignette: false
	}
];
function applyStyle(p, s) {
	delete p.amounts;
	const m = MOODS.find((x) => x.id === s.mood);
	if (m) applyMood(p, m);
	p.scenes = [s.scene];
	p.clips = [];
	p.sceneMode = "single";
	p.sceneLengths = [];
	p.textMode = s.textMode;
	p.highlight = s.highlight;
	p.colors.hl = s.hl;
	p.grain = s.grain;
	p.vignette = s.vignette;
}
/** The style the project still has, if any. */
function currentStyle(p) {
	return STYLES.find((s) => p.scenes.length === 1 && p.scenes[0] === s.scene && currentMood(p) === s.mood && p.textMode === s.textMode && p.highlight === s.highlight && p.grain === s.grain && p.vignette === s.vignette && (!s.highlight || p.colors.hl === s.hl))?.id ?? null;
}
var VIBES = [
	{
		id: "tahajjud",
		label: "Tahajjud",
		scene: "night",
		mood: "night",
		textMode: "ayah",
		highlight: true,
		hl: "#f2c46b",
		grain: false,
		vignette: true,
		effect: "glow",
		pause: 0,
		gap: "hold"
	},
	{
		id: "fajr",
		label: "Fajr",
		scene: "kid-clouds",
		mood: "dawn",
		textMode: "ayah",
		highlight: true,
		hl: "#f2c98a",
		grain: false,
		vignette: true,
		effect: "blur-in",
		pause: 0,
		gap: "hold"
	},
	{
		id: "rain",
		label: "After rain",
		scene: "mist",
		mood: "serene",
		textMode: "ayah",
		highlight: true,
		hl: "#e4ecf7",
		grain: true,
		vignette: true,
		effect: "mist",
		pause: 0,
		gap: "hold",
		grade: "cool"
	},
	{
		id: "golden",
		label: "Golden hour",
		scene: "dunes",
		mood: "gold",
		textMode: "ayah",
		highlight: true,
		hl: "#f8e7b9",
		grain: true,
		vignette: true,
		effect: "ink",
		pause: 0,
		gap: "hold"
	},
	{
		id: "stillness",
		label: "Stillness",
		scene: "charcoal",
		mood: "minimal",
		textMode: "words",
		highlight: false,
		hl: "#f2c46b",
		grain: false,
		vignette: false,
		effect: "fade",
		pause: 0,
		gap: "clear",
		wordsPerStep: 2
	}
];
/** Apply a vibe; `keepScene` keeps the user's footage, `paced` is the text mode for this reciter's pace. */
function applyVibe(p, v, keepScene, paced) {
	applyStyle(p, v);
	if (keepScene) p.scenes = [keepScene];
	p.textEffect = v.effect;
	p.pause = v.pause;
	p.gap = v.gap;
	if (v.grade) p.grade = v.grade;
	if (v.wordsPerStep) p.wordsPerStep = v.wordsPerStep;
	if (paced && v.textMode !== "words") p.textMode = paced;
}
/** The vibe the project still has (on any single background), if any. */
function currentVibe(p) {
	if (p.scenes.length !== 1) return null;
	const keys = [
		"textEffect",
		"transition",
		"colors",
		"grade",
		"scrim",
		"enFont",
		"pause",
		"gap",
		"highlight",
		"grain",
		"vignette",
		"sceneMode"
	];
	return VIBES.find((v) => {
		const q = structuredClone(p);
		applyVibe(q, v, p.scenes[0], p.textMode);
		return keys.every((k) => JSON.stringify(q[k]) === JSON.stringify(p[k])) && (v.textMode !== "words" || p.textMode === "words");
	})?.id ?? null;
}
/** The vibe for this moment: the footage picked (if any) first, then the local hour. */
function recommendVibe(footage, hour) {
	const by = (id) => VIBES.find((v) => v.id === id);
	const fromFootage = {
		night: "tahajjud",
		sky: "fajr",
		light: "fajr",
		rain: "rain",
		sea: "rain",
		forest: "rain",
		desert: "golden",
		mountains: "golden"
	};
	if (footage && fromFootage[footage]) return {
		vibe: by(fromFootage[footage]),
		why: "footage"
	};
	if (hour >= 20 || hour < 4) return {
		vibe: by("tahajjud"),
		why: "night"
	};
	if (hour < 8) return {
		vibe: by("fajr"),
		why: "dawn"
	};
	if (hour >= 16) return {
		vibe: by("golden"),
		why: "evening"
	};
	return {
		vibe: by("rain"),
		why: "day"
	};
}
/** Quick reel footage preferences → calm searches (rule 4: nature and light only, no people). */
var FOOTAGE = [
	{
		id: "sky",
		label: "Sky",
		q: "clouds sky"
	},
	{
		id: "sea",
		label: "Sea",
		q: "ocean waves"
	},
	{
		id: "rain",
		label: "Rain",
		q: "rain drops"
	},
	{
		id: "mountains",
		label: "Mountains",
		q: "mountains mist"
	},
	{
		id: "forest",
		label: "Forest",
		q: "forest trees"
	},
	{
		id: "desert",
		label: "Desert",
		q: "desert dunes"
	},
	{
		id: "night",
		label: "Night",
		q: "night sky stars"
	},
	{
		id: "light",
		label: "Light",
		q: "sunlight rays"
	}
];
var STORE = "media";
var tx = (mode, run) => tx$1(STORE, mode, run);
var thumbUrls = /* @__PURE__ */ new Map();
function register(m) {
	if (!thumbUrls.has(m.id)) thumbUrls.set(m.id, URL.createObjectURL(m.thumb));
	const thumb = thumbUrls.get(m.id);
	const b = m.kind === "image" ? {
		id: m.id,
		label: m.label,
		kind: "image",
		src: m.blob,
		thumb,
		credit: m.credit
	} : {
		id: m.id,
		label: m.label,
		kind: "video",
		src: m.blob,
		thumb,
		credit: m.credit
	};
	registerBackground(b);
}
var loaded = null;
/** Registers every library item as a background (once per page load). Never fails: no storage → empty library. */
function loadLibrary() {
	loaded ??= tx("readonly", (s) => s.getAll()).then((items) => items.sort((a, b) => b.added - a.added).forEach(register)).catch((e) => console.warn("Media library unavailable", e));
	return loaded;
}
async function deleteMedia(id) {
	await tx("readwrite", (s) => s.delete(id));
	unregisterBackground(id);
	const url = thumbUrls.get(id);
	if (url) URL.revokeObjectURL(url);
	thumbUrls.delete(id);
}
async function hasMedia(id) {
	return await tx("readonly", (s) => s.getKey(id)) !== void 0;
}
async function save(m) {
	navigator.storage?.persist?.().catch(() => {});
	await tx("readwrite", (s) => s.put(m));
	register(m);
}
var TW = 216;
var TH = 384;
function canvas(w, h) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	return c;
}
var jpeg = (c, q) => new Promise((resolve, reject) => c.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("Could not encode the image")), "image/jpeg", q));
/** Thumbnails as WebP (about half the size of JPEG) where the browser can write it, else JPEG. */
var smallImage = (c, q) => new Promise((resolve) => c.toBlob(resolve, "image/webp", q)).then((b) => b && b.type === "image/webp" ? b : jpeg(c, q));
/** A 9:16 thumbnail of `src`, cropped to cover. */
function thumbnail(src, sw, sh) {
	const c = canvas(TW, TH);
	const ctx = c.getContext("2d");
	const k = Math.max(TW / sw, TH / sh);
	ctx.drawImage(src, (TW - sw * k) / 2, (TH - sh * k) / 2, sw * k, sh * k);
	return smallImage(c, .8);
}
/**
* An image ready for the reel: no larger than it needs to be to cover the 1080×1920 frame with room
* for the Ken Burns motion, as an opaque JPEG.
*/
async function prepareImage(file) {
	let bmp;
	try {
		bmp = await createImageBitmap(file);
	} catch {
		throw new Error("This image could not be opened");
	}
	const k = Math.min(1, Math.max(1296 / bmp.width, 2304 / bmp.height), 4096 / Math.max(bmp.width, bmp.height));
	const c = canvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
	const ctx = c.getContext("2d");
	ctx.fillStyle = "#000";
	ctx.fillRect(0, 0, c.width, c.height);
	ctx.drawImage(bmp, 0, 0, c.width, c.height);
	const out = {
		blob: await jpeg(c, .9),
		thumb: await thumbnail(bmp, bmp.width, bmp.height)
	};
	bmp.close();
	return out;
}
/** Checks that this device can decode the video, and takes its first frame as the thumbnail. */
async function prepareVideo(file) {
	if (file.size > 25e7) throw new Error(`Videos up to 250 MB, please`);
	const input = new Input({
		source: new BlobSource(file),
		formats: ALL_FORMATS
	});
	try {
		const track = await input.getPrimaryVideoTrack().catch(() => null);
		if (!track) throw new Error("This file has no video this app can read");
		if (!await track.canDecode()) throw new Error("This device cannot play this video format");
		const first = await new CanvasSink(track, {
			width: TW,
			height: TH,
			fit: "cover"
		}).getCanvas(await track.getFirstTimestamp());
		if (!first) throw new Error("This video has no frames");
		const c = canvas(TW, TH);
		c.getContext("2d").drawImage(first.canvas, 0, 0);
		return {
			blob: file,
			thumb: await smallImage(c, .8)
		};
	} finally {
		input.dispose();
	}
}
var uid = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, "").slice(0, 16);
/** Adds a file picked from the device. Its sound is never used (rule 3: recitation audio only). */
async function importFile(file) {
	const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : null;
	if (!kind) throw new Error(`${file.name}: not an image or a video`);
	const p = kind === "image" ? await prepareImage(file) : await prepareVideo(file);
	const label = file.name.replace(/\.[^.]+$/, "").slice(0, 40) || (kind === "image" ? "Photo" : "Video");
	const m = {
		id: `u:${uid()}`,
		kind,
		label,
		...p,
		added: Date.now()
	};
	await save(m);
	return m;
}
/** Adds media downloaded from a stock library (kept here: no permanent hotlinking). */
async function importDownload(id, kind, blob, label, credit) {
	const m = {
		id,
		kind,
		label,
		...kind === "image" ? await prepareImage(blob) : await prepareVideo(blob),
		added: Date.now(),
		credit
	};
	await save(m);
	return m;
}
/** Space used by this site on the device (library, caches), if the browser says. */
async function storageUsed() {
	try {
		return (await navigator.storage?.estimate?.())?.usage ?? null;
	} catch {
		return null;
	}
}
//#endregion
//#region src/data/stock.ts
var SOURCE_NAME = {
	pixabay: "Pixabay",
	pexels: "Pexels"
};
var SOURCE_SITE = {
	pixabay: "https://pixabay.com/",
	pexels: "https://www.pexels.com/"
};
var PROXY = EDGE;
var stockEnabled = () => PROXY !== "";
/** Calm search ideas, used when the proxy has no curated collections (rule 4: nature/abstract, no people). */
var SUGGESTIONS = [
	"Clouds",
	"Sea",
	"Mountains",
	"Night sky",
	"Rain",
	"Forest",
	"Desert",
	"Sunset",
	"Water",
	"Snow"
];
var sources = null;
/** What the proxy offers. An older proxy without /sources has Pixabay search only. */
function stockSources() {
	sources ??= fetch(`${PROXY}/sources`).then(async (r) => r.ok ? await r.json() : {
		pixabay: true,
		pexels: false,
		collections: []
	}).catch(() => {
		sources = null;
		return {
			pixabay: true,
			pexels: false,
			collections: []
		};
	});
	return sources;
}
var pages = /* @__PURE__ */ new Map();
function searchStock(s) {
	const params = new URLSearchParams({
		source: s.source,
		type: s.type,
		page: String(s.page)
	});
	if (s.collection) params.set("collection", s.collection);
	else params.set("q", (s.q ?? "").trim().slice(0, 100));
	const key = params.toString().toLowerCase();
	if (!pages.has(key)) {
		const kept = keptPage(key);
		const p = kept ? Promise.resolve(kept) : fetch(`${PROXY}/search?${params}&i=${installId()}`).then(async (r) => {
			if (!r.ok) {
				const msg = (await r.json().catch(() => null))?.error;
				throw new Error(r.status === 429 ? msg ?? "Too many searches — try again in a minute" : msg ?? `Search failed (${r.status})`);
			}
			const page = await r.json();
			for (const h of page.hits) h.source ??= s.source;
			keepPage(key, page);
			return page;
		});
		p.catch(() => pages.delete(key));
		pages.set(key, p);
	}
	return pages.get(key);
}
var KEPT = "stockPages";
var KEPT_MAX = 16;
var readKept = () => {
	try {
		return JSON.parse(localStorage.getItem(KEPT) ?? "{}") ?? {};
	} catch {
		return {};
	}
};
function keptPage(key) {
	const k = readKept()[key];
	return k && Date.now() - k.at < 864e5 && Array.isArray(k.page?.hits) ? k.page : null;
}
function keepPage(key, page) {
	const all = readKept();
	all[key] = {
		at: Date.now(),
		page
	};
	const keep = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, KEPT_MAX);
	try {
		localStorage.setItem(KEPT, JSON.stringify(Object.fromEntries(keep)));
	} catch {}
}
var stockId = (h) => `${h.source === "pexels" ? "pe" : "px"}:${h.type}:${h.id}`;
/** Downloads a hit into the library (once; later picks use the stored copy). */
async function downloadHit(h, onProgress) {
	const id = stockId(h);
	if (await hasMedia(id)) return id;
	const relay = () => fetch(`${PROXY}/file?${new URLSearchParams({
		url: h.src,
		i: installId()
	})}`);
	const r = await fetch(h.src).then((x) => x.ok || !h.alt ? x : fetch(h.alt)).catch(() => h.alt ? fetch(h.alt).catch(relay) : relay());
	if (!r.ok || !r.body) throw new Error(r.status === 403 || r.status === 410 ? "This link has expired — search again later" : `Download failed (${r.status})`);
	const total = Number(r.headers.get("content-length")) || 0;
	const reader = r.body.getReader();
	const chunks = [];
	let got = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		got += value.length;
		if (total) onProgress?.(got / total);
	}
	const blob = new Blob(chunks, { type: r.headers.get("content-type") ?? (h.type === "image" ? "image/jpeg" : "video/mp4") });
	const label = (h.tags.split(",")[0]?.trim() || (h.type === "image" ? "Photo" : "Video")).replace(/^./, (c) => c.toUpperCase()).slice(0, 40);
	await importDownload(id, h.type, blob, label, {
		author: h.user,
		url: h.page,
		source: SOURCE_NAME[h.source ?? "pixabay"]
	});
	return id;
}
//#endregion
//#region src/data/starter.ts
var POOL = "starterClips";
var USED = "starterUsed";
var POOL_SIZE = 2;
var QUERIES = FOOTAGE.filter((f) => f.id !== "night").map((f) => f.q);
var read = (k) => {
	try {
		const v = JSON.parse(localStorage.getItem(k) ?? "[]");
		return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
};
var write = (k, v) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {}
};
var conn = () => navigator.connection;
/** Clips still in the library (the user may have removed one from My media). */
async function ready() {
	await loadLibrary();
	const pool = read(POOL).filter((id) => isBackground(id));
	write(POOL, pool);
	return pool;
}
var filling = null;
/** Downloads one more clip into the pool (one at a time). Resolves with its id, or null. */
function fillStarter(force = false) {
	if (!stockEnabled() || !force && conn()?.saveData) return Promise.resolve(null);
	filling ??= (async () => {
		const pool = await ready();
		if (pool.length >= POOL_SIZE && !force) return null;
		const used = /* @__PURE__ */ new Set([...read(USED), ...pool]);
		const src = await stockSources();
		const source = src.pixabay ? "pixabay" : src.pexels ? "pexels" : null;
		if (!source) return null;
		const start = Number(localStorage.getItem("starterQ") ?? "0") || 0;
		for (let k = 0; k < QUERIES.length; k++) {
			const qi = (start + k) % QUERIES.length;
			const hits = ((await searchStock({
				source,
				type: "video",
				q: QUERIES[qi],
				page: 1
			}).catch(() => null))?.hits ?? []).filter((x) => (x.duration ?? 0) >= 8 && !used.has(stockId(x))).slice(0, 8);
			if (!hits.length) continue;
			const tall = hits.filter((x) => x.height > x.width);
			const list = tall.length ? tall : hits;
			const hit = list[Math.floor(Math.random() * Math.min(list.length, 5))];
			try {
				localStorage.setItem("starterQ", String(qi + 1));
			} catch {}
			const id = await downloadHit(hit);
			write(POOL, [...read(POOL).filter((x) => x !== id), id]);
			return id;
		}
		return null;
	})().catch(() => null).finally(() => {
		filling = null;
	});
	return filling;
}
/** A clip for a new reel: one from the pool at once (taken out of it), else null. Tops up the pool. */
async function takeStarter() {
	const pool = await ready();
	const id = pool.shift() ?? null;
	write(POOL, pool);
	if (id) write(USED, [...read(USED).filter((x) => x !== id), id].slice(-40));
	window.setTimeout(() => void fillStarter(), 4e3);
	return id;
}
/** The clip being downloaded right now for a reel that opened before any was ready. */
async function waitStarter() {
	const id = await fillStarter(true);
	if (!id) return null;
	return takeStarter().then((x) => x ?? id);
}
/** Called once after start (main.ts, 20 s in): keeps the pool ready, quietly. */
function warmStarter() {
	if (!stockEnabled()) return;
	const c = conn();
	const wifi = c?.type ? c.type === "wifi" || c.type === "ethernet" : !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
	let maker = false;
	try {
		maker = localStorage.getItem("studioUsed") === "1";
	} catch {}
	if (!wifi && !maker) return;
	const go = () => void fillStarter();
	if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 5e3 });
	else go();
}
//#endregion
export { currentVibe as C, currentStyle as S, storageUsed as _, SOURCE_NAME as a, applyStyle as b, downloadHit as c, stockId as d, stockSources as f, smallImage as g, loadLibrary as h, warmStarter as i, searchStock as l, importFile as m, takeStarter as n, SOURCE_SITE as o, deleteMedia as p, waitStarter as r, SUGGESTIONS as s, fillStarter as t, stockEnabled as u, STYLES as v, recommendVibe as w, applyVibe as x, VIBES as y };
