const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./native-DxvSqA6d.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { r as idle, s as unmetered } from "./mushafDownload-Plx_pvKv.js";
import { r as keptCache, t as forgetKept } from "./keptAudio-CKcDH_Fk.js";
import { n as pinQdc } from "./qdc-DUe5GoDI.js";
import { a as everyayahUrl, c as reciterById, i as covers, l as reciterCredit, n as RECITERS } from "./reciters-CcksF1jw.js";
import { a as mp3quranSurah, i as mp3quranSizes, o as alignedWords } from "./mp3quran-BOK-wKiq.js";
//#region src/data/reciterDownload.ts
var WANT = "favReciters";
var KEPT = "favKept";
var read = (k) => {
	try {
		const v = JSON.parse(localStorage.getItem(k) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
};
var write = (k, v) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {}
};
var favouriteIds = () => Object.keys(read(WANT)).map(Number).filter((id) => RECITERS.some((r) => r.id === id));
var isFavourite = (id) => String(id) in read(WANT);
var wantedSurahs = (id) => read(WANT)[id] ?? [];
/** Favourites first, in the list's own order otherwise. */
var favouritesFirst = (list) => [...list.filter((r) => isFavourite(r.id)), ...list.filter((r) => !isFavourite(r.id))];
/** Every surah this reciter has a recording of. */
var allSurahs = (r) => Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => covers(r, s));
function keptInfo(id) {
	const want = wantedSurahs(id);
	const k = read(KEPT)[id];
	const have = new Set(k?.s ?? []);
	return {
		kept: want.filter((s) => have.has(s)).length,
		wanted: want.length,
		bytes: k?.bytes ?? 0,
		waiting: !navigator.onLine || !unmetered() && !anyNet(),
		running: busy === id,
		paused: held
	};
}
/** Downloads may use mobile data too (the user said so once; this device). */
var anyNet = () => {
	try {
		return localStorage.getItem("favAnyNet") === "1";
	} catch {
		return false;
	}
};
function allowMobileData() {
	try {
		localStorage.setItem("favAnyNet", "1");
	} catch {}
	held = false;
	changed();
	keepFavourites();
}
var mobileDataAllowed = anyNet;
/** Paused from the notification (Cancel): until the user resumes or the app starts again. */
var held = false;
function resumeDownloads() {
	held = false;
	changed();
	keepFavourites();
}
var live = null;
/** What is happening now for reciter `id` (null when it is not downloading). */
function downloadProgress(id) {
	if (!live || live.id !== id) return null;
	const secs = (Date.now() - live.startedAt) / 1e3;
	const bps = secs > 2 ? live.bytes / secs : 0;
	const left = live.left === null ? null : Math.max(0, live.left - live.surahBytes);
	return {
		surah: live.surah,
		bytes: live.bytes,
		left,
		bps,
		eta: left !== null && bps > 0 ? left / bps : null
	};
}
var lastTell = 0;
var tellSoon = () => {
	const now = Date.now();
	if (now - lastTell < 700) return;
	lastTell = now;
	changed();
};
/** Star a reciter and keep `surahs` (added to what is wanted already); null = no longer a favourite,
*  everything kept for it is deleted. */
async function setFavourite(id, surahs, replace = false) {
	const want = read(WANT);
	if (surahs === null) {
		delete want[id];
		write(WANT, want);
		const kept = read(KEPT);
		delete kept[id];
		write(KEPT, kept);
		stopFor = id;
		await caches.delete(keptCache(id)).catch(() => {});
		forgetKept();
	} else {
		want[id] = [.../* @__PURE__ */ new Set([...replace ? [] : want[id] ?? [], ...surahs])].sort((a, b) => a - b);
		write(WANT, want);
		if (surahs.length) navigator.storage?.persist?.().catch(() => false);
	}
	changed();
	keepFavourites();
}
var changed = () => window.dispatchEvent(new Event("favourites-changed"));
var START = [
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
	604,
	605
];
var pages = (s) => Math.max(.4, START[s] - START[s - 1]);
async function estimateBytes(r, surahs) {
	if (r.mp3quran) {
		const sizes = await mp3quranSizes(r).catch(() => ({}));
		return surahs.reduce((sum, s) => sum + (sizes[s] ?? 0), 0);
	}
	const kbps = Number(/(\d+)kbps/.exec(r.qdc === false ? r.everyayah ?? "" : "")?.[1] ?? 128);
	const perPage = 66 * (r.style === "Mujawwad" ? 2 : 1);
	return surahs.reduce((sum, s) => sum + pages(s), 0) * perPage * kbps * 125;
}
var busy = 0;
var stopFor = 0;
var started = false;
var failed = /* @__PURE__ */ new Set();
/** Start (or resume) keeping the favourites' surahs. Safe to call often. */
function keepFavourites() {
	if (!started) {
		started = true;
		const go = () => keepFavourites();
		navigator.connection?.addEventListener?.("change", go);
		window.addEventListener("online", go);
		document.addEventListener("visibilitychange", go);
	}
	if (busy || !ready()) return;
	run();
}
var ready = () => !held && navigator.onLine && (unmetered() || anyNet());
function nextJob() {
	const kept = read(KEPT);
	for (const id of favouriteIds()) {
		const have = new Set(kept[id]?.s ?? []);
		const s = wantedSurahs(id).find((x) => !have.has(x) && !failed.has(`${id}/${x}`));
		if (s) return [reciterById(id), s];
	}
	return null;
}
async function run() {
	let guard = null;
	let guardFor = 0;
	try {
		for (let job = nextJob(); job && ready(); job = nextJob()) {
			const [r, s] = job;
			busy = r.id;
			stopFor = 0;
			const have = new Set(read(KEPT)[r.id]?.s ?? []);
			const rest = wantedSurahs(r.id).filter((x) => !have.has(x));
			if (!live || live.id !== r.id) live = {
				id: r.id,
				surah: s,
				startedAt: Date.now(),
				bytes: 0,
				left: null,
				surahBytes: 0
			};
			live.surah = s;
			live.surahBytes = 0;
			live.left = await estimateBytes(r, rest).catch(() => null);
			if (guardFor !== r.id) {
				guard?.stop();
				guardFor = r.id;
				guard = (await __vitePreload(async () => {
					const { exportGuard } = await import("./native-DxvSqA6d.js");
					return { exportGuard };
				}, __vite__mapDeps([0,1,2,3,4,5]), import.meta.url)).exportGuard(t("fav.notif", { name: reciterCredit(r) }), t("fav.pause"), () => {
					held = true;
					stopFor = r.id;
					changed();
				});
			}
			const total = wantedSurahs(r.id).length;
			guard?.progress(total ? (total - rest.length) / total : 0);
			changed();
			await idle();
			try {
				const bytes = await keepSurah(r, s);
				if (stopFor === r.id || !isFavourite(r.id)) continue;
				const kept = read(KEPT);
				const k = kept[r.id] ?? {
					s: [],
					bytes: 0
				};
				if (!k.s.includes(s)) {
					k.s.push(s);
					k.bytes += bytes;
				}
				kept[r.id] = k;
				write(KEPT, kept);
			} catch (e) {
				if (e.message !== "paused") failed.add(`${r.id}/${s}`);
			}
			changed();
		}
	} finally {
		busy = 0;
		live = null;
		guard?.stop();
		changed();
	}
}
/** Downloads one surah of a reciter into its cache; returns the bytes added. */
async function keepSurah(r, s) {
	const cache = await caches.open(keptCache(r.id));
	let urls;
	if (r.qdc !== false) urls = [await pinQdc(r.id, s)];
	else if (r.mp3quran) urls = [(await mp3quranSurah(r, s)).audioUrl];
	else {
		const meta = await loadMeta();
		await alignedWords(r, s);
		urls = Array.from({ length: meta[s - 1].ayahs }, (_, i) => everyayahUrl(r, s, i + 1));
	}
	let bytes = 0;
	let i = 0;
	const worker = async () => {
		while (i < urls.length) {
			const url = urls[i++];
			if (stopFor === r.id || !ready()) throw new Error("paused");
			const hit = await cache.match(url);
			if (hit) {
				bytes += Number(hit.headers.get("Content-Length")) || 0;
				continue;
			}
			const res = await fetch(url);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			if (!url.includes("archive.org/") && res.url && res.url.slice(0, res.url.lastIndexOf("/")) !== url.slice(0, url.lastIndexOf("/"))) throw new Error("redirected");
			const blob = await counted(res);
			await cache.put(url, new Response(blob, { headers: {
				"Content-Type": "audio/mpeg",
				"Content-Length": String(blob.size)
			} }));
			bytes += blob.size;
		}
	};
	await Promise.all([
		worker(),
		worker(),
		worker()
	].slice(0, urls.length > 1 ? 3 : 1));
	return bytes;
}
/** The body, counted into the live progress as it arrives. */
async function counted(res) {
	const reader = res.body?.getReader();
	if (!reader) {
		const b = await res.blob();
		if (live) {
			live.bytes += b.size;
			live.surahBytes += b.size;
		}
		return b;
	}
	const parts = [];
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		parts.push(value);
		if (live) {
			live.bytes += value.length;
			live.surahBytes += value.length;
		}
		tellSoon();
	}
	return new Blob(parts, { type: "audio/mpeg" });
}
/** Space this device says is free (bytes), if it can tell. */
async function freeSpace() {
	try {
		const e = await navigator.storage?.estimate?.();
		return e?.quota !== void 0 && e.usage !== void 0 ? e.quota - e.usage : null;
	} catch {
		return null;
	}
}
//#endregion
export { favouriteIds as a, isFavourite as c, mobileDataAllowed as d, resumeDownloads as f, estimateBytes as i, keepFavourites as l, wantedSurahs as m, allowMobileData as n, favouritesFirst as o, setFavourite as p, downloadProgress as r, freeSpace as s, allSurahs as t, keptInfo as u };
