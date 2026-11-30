//#region src/data/offlineMarks.ts
var parse = (k) => {
	try {
		const v = JSON.parse(localStorage.getItem(k) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
};
function offlineSurahs(id) {
	const out = new Set(parse("favKept")[id]?.s ?? []);
	for (const v of Object.values(parse("listenKept"))) {
		const tag = Array.isArray(v) ? v[2] : null;
		if (typeof tag !== "string") continue;
		const [r, s] = tag.split(":").map(Number);
		if (r === id && s) out.add(s);
	}
	return out;
}
/** The reciter the Listen tab plays (shared with the reel default), or null before one was picked. */
function listenReciterId() {
	try {
		const v = Number(localStorage.getItem("reelReciter"));
		return v > 0 ? v : null;
	} catch {
		return null;
	}
}
//#endregion
export { offlineSurahs as n, listenReciterId as t };
