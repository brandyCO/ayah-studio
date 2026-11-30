import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/data/keptAudio.ts
var keptCache = (id) => `kept-reciter-${id}`;
var blobs = /* @__PURE__ */ new Map();
/** The kept copy of a recitation file, or null. */
async function keptBlob(url) {
	const hit = blobs.get(url);
	if (hit) return hit;
	if (typeof caches === "undefined" || !anyKept() && !anyListened()) return null;
	try {
		const res = await caches.match(url);
		if (!res?.ok || !/audio|mpeg|octet/.test(res.headers.get("Content-Type") ?? "audio")) return null;
		const b = await res.blob();
		if (anyListened()) __vitePreload(() => import("./listenCache-BKczEySs.js").then((m) => m.touchListened(url)), [], import.meta.url).catch(() => {});
		if (blobs.size >= 24) blobs.delete(blobs.keys().next().value);
		blobs.set(url, b);
		return b;
	} catch {
		return null;
	}
}
/** Whether anything was kept from listening (listenCache.ts). */
var anyListened = () => {
	try {
		return (localStorage.getItem("listenKept") ?? "{}") !== "{}";
	} catch {
		return false;
	}
};
/** Whether any reciter has files kept (skips the cache lookups for everyone else). */
var anyKept = () => {
	try {
		return (localStorage.getItem("favKept") ?? "{}") !== "{}";
	} catch {
		return false;
	}
};
function forgetKept() {
	blobs.clear();
	for (const u of urls.values()) URL.revokeObjectURL(u);
	urls.clear();
}
var urls = /* @__PURE__ */ new Map();
/** What an <audio> element should load: a local object URL for a kept file, else the URL itself. */
async function playableUrl(url) {
	const have = urls.get(url);
	if (have) return have;
	const b = await keptBlob(url);
	if (!b) return url;
	const u = URL.createObjectURL(b.type ? b : b.slice(0, b.size, "audio/mpeg"));
	urls.set(url, u);
	if (urls.size > 8) {
		const [k, v] = urls.entries().next().value;
		urls.delete(k);
		URL.revokeObjectURL(v);
	}
	return u;
}
//#endregion
export { playableUrl as i, keptBlob as n, keptCache as r, forgetKept as t };
