//#region src/data/db.ts
var NAME = "ayah-studio";
var VERSION = 5;
var dbp = null;
function open() {
	if (!dbp) {
		dbp = new Promise((resolve, reject) => {
			const req = indexedDB.open(NAME, VERSION);
			req.onupgradeneeded = () => {
				const d = req.result;
				if (!d.objectStoreNames.contains("media")) d.createObjectStore("media", { keyPath: "id" });
				if (!d.objectStoreNames.contains("drafts")) d.createObjectStore("drafts", { keyPath: "id" });
				if (!d.objectStoreNames.contains("audio")) d.createObjectStore("audio", { keyPath: "key" }).createIndex("used", "used");
				if (!d.objectStoreNames.contains("timings")) d.createObjectStore("timings", { keyPath: "key" }).createIndex("used", "used");
				if (!d.objectStoreNames.contains("reflections")) d.createObjectStore("reflections", { keyPath: "id" });
				if (!d.objectStoreNames.contains("tafsir")) d.createObjectStore("tafsir", { keyPath: "key" }).createIndex("used", "used");
				if (!d.objectStoreNames.contains("recordings")) d.createObjectStore("recordings", { keyPath: "id" }).createIndex("ref", "ref");
			};
			req.onsuccess = () => {
				req.result.onversionchange = () => {
					req.result.close();
					dbp = null;
				};
				resolve(req.result);
			};
			req.onerror = () => reject(req.error);
			req.onblocked = () => reject(/* @__PURE__ */ new Error("Close the app in other tabs to update its storage"));
		});
		dbp.catch(() => dbp = null);
	}
	return dbp;
}
/** One request in its own transaction; resolves when the transaction has committed. */
async function tx(store, mode, run) {
	const d = await open();
	return new Promise((resolve, reject) => {
		const t = d.transaction(store, mode);
		const req = run(t.objectStore(store));
		t.oncomplete = () => resolve(req ? req.result : void 0);
		t.onerror = () => reject(t.error ?? req?.error);
		t.onabort = () => reject(t.error ?? /* @__PURE__ */ new Error("Storage transaction aborted"));
	});
}
/** Drops the least recently used entries of a store with a `used` index beyond `max`. */
async function keepNewest(store, max) {
	const count = await tx(store, "readonly", (s) => s.count());
	if (count <= max) return;
	let extra = count - max;
	await tx(store, "readwrite", (s) => {
		const req = s.index("used").openKeyCursor();
		req.onsuccess = () => {
			const c = req.result;
			if (!c || extra-- <= 0) return;
			s.delete(c.primaryKey);
			c.continue();
		};
	});
}
/**
* Drops the least recently used entries of `store` until the kept bytes fit in `maxBytes`.
* `size` is read from each entry (its stored size, or the length of its bytes for older entries).
*/
async function keepUnderBytes(store, maxBytes, size) {
	let total = 0;
	await tx(store, "readwrite", (s) => {
		const req = s.index("used").openCursor(null, "prev");
		req.onsuccess = () => {
			const c = req.result;
			if (!c) return;
			total += size(c.value);
			if (total > maxBytes) c.delete();
			c.continue();
		};
	});
}
//#endregion
export { keepUnderBytes as n, tx as r, keepNewest as t };
