import { r as tx } from "./db-DtrGoKOh.js";
//#region src/data/reflections.ts
var MAX_TEXT = 5e3;
var TOMBSTONE_DAYS = 120;
var noteId = (s, a) => `${s}:${a}`;
var validEntry = (e) => {
	const x = e;
	return !!x && typeof x.id === "string" && x.id.length >= 1 && x.id.length <= 40 && typeof x.at === "number" && typeof x.edited === "number" && typeof x.text === "string" && x.text.length <= 5e3;
};
var validNote = (r) => {
	const x = r;
	return !!x && Number.isInteger(x.s) && x.s >= 1 && x.s <= 114 && Number.isInteger(x.a) && x.a >= 1 && x.a <= 286 && Array.isArray(x.entries);
};
var clean = (e) => ({
	id: e.id,
	at: e.at,
	edited: e.edited,
	text: e.deleted ? "" : e.text,
	...e.deleted ? { deleted: true } : {}
});
var cache = /* @__PURE__ */ new Map();
var loading = null;
/** Reads the notes from storage once; call (and await) before using the functions below. */
function loadReflections() {
	loading ??= tx("reflections", "readonly", (st) => st.getAll()).then((list) => {
		for (const r of list) if (validNote(r)) cache.set(r.id, {
			...r,
			entries: r.entries.filter(validEntry)
		});
	}).catch((e) => console.warn("Reflections unavailable", e));
	return loading;
}
var liveEntries = (r) => r.entries.filter((e) => !e.deleted).sort((x, y) => x.at - y.at);
/** When the newest paragraph was started. */
var lastWritten = (r) => Math.max(0, ...liveEntries(r).map((e) => e.at));
var lastEdited = (r) => Math.max(0, ...liveEntries(r).map((e) => e.edited));
/** Notes with something written, most recently edited first. */
var reflections = () => [...cache.values()].filter((r) => liveEntries(r).length).sort((x, y) => lastEdited(y) - lastEdited(x));
function reflectionAt(s, a) {
	const r = cache.get(noteId(s, a));
	return r && liveEntries(r).length ? r : void 0;
}
/** Every note with its removed paragraphs (for syncing). */
var reflectionRecords = () => [...cache.values()];
function persist(r) {
	const old = Date.now() - TOMBSTONE_DAYS * 864e5;
	r.entries = r.entries.filter((e) => !e.deleted || e.edited > old).sort((x, y) => x.at - y.at).slice(-200);
	if (r.entries.length) {
		cache.set(r.id, r);
		tx("reflections", "readwrite", (st) => st.put(r)).catch((e) => console.warn("Could not save the reflection", e));
	} else {
		cache.delete(r.id);
		tx("reflections", "readwrite", (st) => st.delete(r.id)).catch(() => {});
	}
	window.dispatchEvent(new Event("reflections-changed"));
}
var newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
/**
* Writes a paragraph of the note on s:a — a new one when `entryId` is null — and returns its id.
* Emptying a paragraph removes it. Returns null when nothing was kept.
*/
function writeEntry(s, a, entryId, text) {
	const id = noteId(s, a);
	const r = cache.get(id) ?? {
		id,
		s,
		a,
		entries: []
	};
	const now = Date.now();
	const body = text.slice(0, MAX_TEXT);
	const empty = !body.trim();
	const i = entryId ? r.entries.findIndex((e) => e.id === entryId) : -1;
	if (i < 0) {
		if (empty) return null;
		const e = {
			id: entryId ?? newId(),
			at: now,
			edited: now,
			text: body
		};
		r.entries = [...r.entries, e];
		persist(r);
		return e.id;
	}
	const cur = r.entries[i];
	if (!cur.deleted && cur.text === body) return cur.id;
	r.entries = r.entries.map((e, k) => k !== i ? e : empty ? {
		...e,
		text: "",
		edited: now,
		deleted: true
	} : {
		...e,
		text: body,
		edited: now,
		deleted: void 0
	}).map(clean);
	persist(r);
	return empty ? null : cur.id;
}
/** Removes the whole note on s:a (every paragraph). */
function deleteReflection(s, a) {
	const r = cache.get(noteId(s, a));
	if (!r) return;
	const now = Date.now();
	r.entries = r.entries.map((e) => e.deleted ? e : {
		...e,
		text: "",
		edited: now,
		deleted: true
	});
	persist(r);
}
/** Merges a note from another device: per paragraph, the newest edit (written or removed) wins. */
function mergeReflection(remote) {
	if (!validNote(remote)) return false;
	const id = noteId(remote.s, remote.a);
	const mine = cache.get(id);
	const byId = new Map((mine?.entries ?? []).map((e) => [e.id, e]));
	let changed = false;
	for (const e of remote.entries.filter(validEntry)) {
		const cur = byId.get(e.id);
		if (!cur || e.edited > cur.edited) {
			byId.set(e.id, clean(e));
			changed = true;
		}
	}
	if (changed) persist({
		id,
		s: remote.s,
		a: remote.a,
		entries: [...byId.values()]
	});
	return changed;
}
/** Lower-case, without accents or harakat (so "quran" finds "Qur'ān"), for the journal's search. */
var fold = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’'`]/g, "").toLowerCase();
/** Where `q` (already folded) occurs in `text`, as a range of the original text; null if nowhere. */
function findFolded(text, q) {
	if (!q) return null;
	let folded = "";
	const start = [];
	const end = [];
	let i = 0;
	for (const ch of text) {
		for (const f of fold(ch)) {
			folded += f;
			start.push(i);
			end.push(i + ch.length);
		}
		i += ch.length;
	}
	const k = folded.indexOf(q);
	return k < 0 ? null : [start[k], end[k + q.length - 1]];
}
//#endregion
export { lastWritten as a, mergeReflection as c, reflections as d, writeEntry as f, fold as i, reflectionAt as l, deleteReflection as n, liveEntries as o, findFolded as r, loadReflections as s, MAX_TEXT as t, reflectionRecords as u };
