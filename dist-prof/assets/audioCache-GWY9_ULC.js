import { n as keepUnderBytes, r as tx, t as keepNewest } from "./db-DtrGoKOh.js";
import { n as keptBlob } from "./keptAudio-CKcDH_Fk.js";
//#region src/data/audioCache.ts
var MAX_ENTRIES = 150;
var MAX_BYTES = 314572800;
var DAY = 864e5;
var trimmed = false;
var sizeOf = (e) => e.size ?? e.bytes?.byteLength ?? 0;
async function store(key, bytes) {
	try {
		await tx("audio", "readwrite", (s) => s.put({
			key,
			bytes: bytes.slice(),
			used: Date.now(),
			size: bytes.byteLength
		}));
		await keepNewest("audio", MAX_ENTRIES);
		if (!trimmed) {
			trimmed = true;
			await keepUnderBytes("audio", MAX_BYTES, sizeOf);
		}
	} catch (e) {
		console.warn("Audio not kept for offline use", e);
	}
}
/** The bytes for `key` from the device if kept before, else from `load()` (then kept). */
async function cachedBytes(key, load) {
	const bar = key.lastIndexOf("|");
	const kept = await keptBlob(key.slice(0, bar));
	if (kept) {
		const part = key.slice(bar + 1);
		if (part === "all") return new Uint8Array(await kept.arrayBuffer());
		const [a, b] = part.split("-").map(Number);
		if (a < kept.size) return new Uint8Array(await kept.slice(a, b + 1).arrayBuffer());
	}
	try {
		const hit = await tx("audio", "readonly", (s) => s.get(key));
		if (hit?.bytes) {
			if (Date.now() - hit.used > DAY) tx("audio", "readwrite", (s) => s.put({
				...hit,
				used: Date.now(),
				size: hit.bytes.byteLength
			})).catch(() => {});
			return hit.bytes;
		}
	} catch {}
	const bytes = await load();
	store(key, bytes);
	return bytes;
}
//#endregion
export { cachedBytes as t };
