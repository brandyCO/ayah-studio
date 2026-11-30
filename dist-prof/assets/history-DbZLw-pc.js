//#region src/data/history.ts
var MAX_SEARCHES = 10;
var MAX_PAGES = 12;
function read(key, ok) {
	try {
		const v = JSON.parse(localStorage.getItem(key) ?? "[]");
		return Array.isArray(v) ? v.filter(ok) : [];
	} catch {
		return [];
	}
}
function write(key, v) {
	try {
		if (v.length) localStorage.setItem(key, JSON.stringify(v));
		else localStorage.removeItem(key);
	} catch {}
}
var isText = (v) => typeof v === "string" && v.length > 0 && v.length <= 100;
var isPage = (v) => {
	const p = v;
	return !!p && [
		p.page,
		p.s,
		p.a,
		p.at
	].every((n) => Number.isInteger(n) && n > 0) && p.page <= 604 && p.s <= 114;
};
var recentSearches = () => read("searchHistory", isText);
/** Remembers a search the user acted on (opened a result or pressed Enter). */
function addSearch(q) {
	const t = q.trim().replace(/\s+/g, " ");
	if (!t || t.length > 100) return;
	const key = t.toLowerCase();
	write("searchHistory", [t, ...recentSearches().filter((x) => x.toLowerCase() !== key)].slice(0, MAX_SEARCHES));
}
var clearSearches = () => write("searchHistory", []);
var recentPages = () => read("recentPages", isPage);
/** A mushaf page the user stayed on (src/ui/mushaf.ts, after a few seconds). */
function addRecentPage(page, s, a) {
	write("recentPages", [{
		page,
		s,
		a,
		at: Date.now()
	}, ...recentPages().filter((p) => p.page !== page)].slice(0, MAX_PAGES));
}
var clearRecentPages = () => write("recentPages", []);
//#endregion
export { recentPages as a, clearSearches as i, addSearch as n, recentSearches as o, clearRecentPages as r, addRecentPage as t };
