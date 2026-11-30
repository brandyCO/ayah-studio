//#region src/data/bookmarks.ts
var KEY = "bookmarks";
var MAX = 500;
var TOMBSTONE_DAYS = 120;
var valid = (b) => {
	const r = b;
	return !!r && Number.isInteger(r.s) && r.s >= 1 && r.s <= 114 && Number.isInteger(r.a) && r.a >= 1 && r.a <= 286 && typeof r.at === "number";
};
/** Every record, removals included (for syncing). */
function bookmarkRecords() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(v) ? v.filter(valid) : [];
	} catch {
		return [];
	}
}
var bookmarks = () => bookmarkRecords().filter((b) => !b.deleted);
function save(list) {
	const old = Date.now() - TOMBSTONE_DAYS * 864e5;
	const kept = list.filter((b) => !b.deleted || b.at > old).sort((x, y) => y.at - x.at);
	const live = kept.filter((b) => !b.deleted).slice(0, MAX);
	try {
		localStorage.setItem(KEY, JSON.stringify([...live, ...kept.filter((b) => b.deleted)]));
	} catch {}
	window.dispatchEvent(new Event("bookmarks-changed"));
}
var same = (b, s, a) => b.s === s && b.a === a;
var isBookmarked = (s, a) => bookmarks().some((b) => same(b, s, a));
/** Adds the bookmark, or removes it if it exists. Returns true when it is now bookmarked. */
function toggleBookmark(s, a) {
	const on = !isBookmarked(s, a);
	save([{
		s,
		a,
		at: Date.now(),
		...on ? {} : { deleted: true }
	}, ...bookmarkRecords().filter((b) => !same(b, s, a))]);
	return on;
}
function removeBookmark(s, a) {
	save([{
		s,
		a,
		at: Date.now(),
		deleted: true
	}, ...bookmarkRecords().filter((b) => !same(b, s, a))]);
}
/** Merges records from another device: per ayah, the newest change (added or removed) wins. */
function mergeBookmarks(remote) {
	const byKey = new Map(bookmarkRecords().map((b) => [`${b.s}:${b.a}`, b]));
	let changed = false;
	for (const r of remote.filter(valid)) {
		const k = `${r.s}:${r.a}`;
		const mine = byKey.get(k);
		if (!mine || r.at > mine.at) {
			byKey.set(k, {
				s: r.s,
				a: r.a,
				at: r.at,
				...r.deleted ? { deleted: true } : {}
			});
			changed = true;
		}
	}
	if (changed) save([...byKey.values()]);
}
//#endregion
export { toggleBookmark as a, removeBookmark as i, bookmarks as n, mergeBookmarks as r, bookmarkRecords as t };
