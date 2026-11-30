import { r as tx, t as keepNewest } from "./db-DtrGoKOh.js";
import { r as keptCache } from "./keptAudio-CKcDH_Fk.js";
//#region src/data/qdc.ts
var HOSTS = ["https://api.qurancdn.com", "https://api.quran.com"];
var cache = /* @__PURE__ */ new Map();
/** Timings kept on this device (IndexedDB) so reels opened before also work offline, in the app too. */
var MAX_KEPT = 120;
async function fetchNetwork(path) {
	let lastErr;
	for (const host of HOSTS) try {
		const res = await fetch(`${host}${path}`, { signal: AbortSignal.timeout(2e4) });
		if (res.ok) return await res.json();
		lastErr = /* @__PURE__ */ new Error(`HTTP ${res.status}`);
	} catch (e) {
		lastErr = e;
	}
	throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}
/** A copy kept within this time is used as it is (timings rarely change): no network call. */
var FRESH_MS = 2592e5;
/** The copy kept on the device while fresh; else network first (then kept), the old copy when offline. */
async function fetchJson(path) {
	const pin = await pinned(path);
	if (pin) return pin;
	const kept = await tx("timings", "readonly", (s) => s.get(path)).catch(() => void 0);
	if (kept?.data && Date.now() - (kept.fetched ?? 0) < FRESH_MS) return kept.data;
	try {
		const data = await fetchNetwork(path);
		tx("timings", "readwrite", (s) => s.put({
			key: path,
			data,
			used: Date.now(),
			fetched: Date.now()
		})).then(() => keepNewest("timings", MAX_KEPT)).catch((e) => console.warn("Timings not kept for offline use", e));
		return data;
	} catch (e) {
		if (kept?.data) return kept.data;
		throw e;
	}
}
var pathOf = (reciterId, surah) => `/api/qdc/audio/reciters/${reciterId}/audio_files?chapter=${surah}&segments=true`;
/** A favourite reciter's timings are kept with their audio (in its own cache, never trimmed), so the
*  timings always match the kept recording and need no network. */
var pinUrl = (path) => `https://kept.invalid${path}`;
async function pinned(path) {
	if (typeof caches === "undefined") return void 0;
	try {
		const res = await caches.match(pinUrl(path));
		return res ? await res.json() : void 0;
	} catch {
		return;
	}
}
/** Keeps this surah's timings for a favourite reciter; returns its audio URL. */
async function pinQdc(reciterId, surah) {
	const path = pathOf(reciterId, surah);
	const d = await fetchJson(path);
	const url = d.audio_files?.[0]?.audio_url;
	if (!url) throw new Error("No recording for this surah");
	await (await caches.open(keptCache(reciterId))).put(pinUrl(path), new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json" } }));
	return url;
}
/** Audio URL and timings of one surah for one reciter (cached in memory and kept on the device). */
function qdcSurah(reciterId, surah) {
	const key = `${reciterId}/${surah}`;
	if (!cache.has(key)) {
		const p = fetchJson(pathOf(reciterId, surah)).then((d) => {
			const f = d.audio_files?.[0];
			if (!f?.audio_url || !Array.isArray(f.verse_timings)) throw new Error("No recording for this surah");
			return fixesFor(reciterId, surah).then((fx) => ({
				audioUrl: f.audio_url,
				duration: f.duration ? f.duration / 1e3 : null,
				timings: new Map(applyFixes(f.verse_timings, fx).map((v) => [v.verse_key, v]))
			}));
		});
		p.catch(() => cache.delete(key));
		cache.set(key, p);
	}
	return cache.get(key);
}
var fixIndex = null;
async function fixesFor(reciterId, surah) {
	fixIndex ??= fetch(`./data/qdc-fix/index.json?v=2026-11-30T10:03`).then((r) => r.ok ? r.json() : {}, () => ({}));
	const list = (await fixIndex)[reciterId];
	if (!list || !list.split(",").includes(String(surah))) return {};
	return fetch(`./data/qdc-fix/${reciterId}/${String(surah).padStart(3, "0")}.json?v=2026-11-30T10:03`).then((r) => r.ok ? r.json() : {}, () => ({}));
}
var seg = (s) => Array.isArray(s) && s.length >= 3 && s.slice(0, 3).every((x) => typeof x === "number") ? s : null;
/** Ends this ayah's audio and words at `at` ms. */
function endAt(v, at) {
	v.timestamp_to = at;
	v.segments = (v.segments ?? []).map((s) => {
		const g = seg(s);
		return g && g[2] > at ? [
			g[0],
			Math.min(g[1], at - 1),
			at
		] : s;
	});
}
function applyFixes(timings, fx) {
	if (!Object.keys(fx).length) return timings;
	const out = timings.map((v) => ({ ...v }));
	const order = [...out].sort((a, b) => a.timestamp_from - b.timestamp_from);
	for (let i = 0; i < order.length; i++) {
		const v = order[i];
		const e = fx[v.verse_key.split(":")[1]];
		if (!e) continue;
		const old = v.timestamp_from;
		const d = e.d ?? 0;
		v.timestamp_from = e.f ?? old + d;
		if (e.w) v.segments = e.w.map((w) => [...w]);
		else if (d) v.segments = (v.segments ?? []).map((s) => {
			const g = seg(s);
			return g ? [
				g[0],
				g[1] + d,
				g[2] + d
			] : s;
		});
		const last = Math.max(0, ...(v.segments ?? []).map((s) => seg(s)?.[2] ?? 0));
		v.timestamp_to = Math.max(e.t ?? v.timestamp_to + d, last);
		const p = order[i - 1];
		if (p && (p.timestamp_to > v.timestamp_from || Math.abs(p.timestamp_to - old) <= 50)) endAt(p, v.timestamp_from);
		const n = order[i + 1];
		if (n && !fx[n.verse_key.split(":")[1]] && v.timestamp_to > n.timestamp_from) endAt(v, n.timestamp_from);
	}
	return out;
}
//#endregion
export { pinQdc as n, qdcSurah as r, applyFixes as t };
