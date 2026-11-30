import { t as forgetKept } from "./keptAudio-CKcDH_Fk.js";
//#region src/data/listenCache.ts
var LISTEN_CACHE = "listen-audio";
var KEY = "listenKept";
var TAGS = /* @__PURE__ */ new Map();
var LIMIT = 8e8;
var read = () => {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
};
var write = (v) => {
	try {
		localStorage.setItem(KEY, JSON.stringify(v));
	} catch {}
};
/** A kept file was played again: it moves to the back of the queue for removal. */
function touchListened(url) {
	const ix = read();
	if (!ix[url]) return;
	ix[url][1] = Date.now();
	write(ix);
}
var queue = [];
var running = false;
/** Keep `url` on this device (in the background, one file at a time). Safe to call often. */
function keepListened(url, tag) {
	if (tag) TAGS.set(url, tag);
	if (typeof caches === "undefined" || !url.startsWith("http") || read()[url] || queue.includes(url)) return;
	queue.push(url);
	if (!running) run();
}
async function run() {
	running = true;
	try {
		while (queue.length) {
			const url = queue.shift();
			if (!navigator.onLine) {
				queue.length = 0;
				break;
			}
			try {
				if (await caches.match(url)) continue;
				const res = await fetch(url);
				if (!res.ok) continue;
				if (!url.includes("archive.org/") && res.url && res.url.slice(0, res.url.lastIndexOf("/")) !== url.slice(0, url.lastIndexOf("/"))) continue;
				const blob = await res.blob();
				if (blob.size < 1e3) continue;
				const cache = await caches.open(LISTEN_CACHE);
				await cache.put(url, new Response(blob, { headers: {
					"Content-Type": "audio/mpeg",
					"Content-Length": String(blob.size)
				} }));
				const ix = read();
				const tag = TAGS.get(url);
				ix[url] = tag ? [
					blob.size,
					Date.now(),
					tag
				] : [blob.size, Date.now()];
				write(ix);
				await trim(cache);
			} catch {}
		}
	} finally {
		running = false;
	}
}
async function trim(cache) {
	const ix = read();
	let total = Object.values(ix).reduce((n, [b]) => n + b, 0);
	if (total <= LIMIT) return;
	for (const [url, [b]] of Object.entries(ix).sort((x, y) => x[1][1] - y[1][1])) {
		if (total <= LIMIT) break;
		await cache.delete(url).catch(() => false);
		delete ix[url];
		total -= b;
	}
	write(ix);
	forgetKept();
}
//#endregion
export { keepListened, touchListened };
