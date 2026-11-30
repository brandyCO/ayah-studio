import { h as hijriDate } from "./ramadan-CWNyozOs.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { B as shopHas, z as shopAdd } from "./garden-gyDagufg.js";
import { l as WARDROBE } from "./figure-DfeiMjwb.js";
import { c as nightsKept } from "./season-CBBvTCD8.js";
//#region src/data/wardrobe.ts
var STREAK = {
	s7: 7,
	s30: 30,
	s100: 100,
	s365: 365
};
function hijri(d) {
	const v = hijriDate(d);
	return v && {
		month: v.month,
		day: v.day
	};
}
/** The season on now, if any. */
function seasonNow(d = /* @__PURE__ */ new Date()) {
	const h = hijri(d);
	if (!h) return null;
	if (h.month === 9) return "ramadan";
	if (h.month === 10 && h.day <= 3) return "fitr";
	if (h.month === 12 && h.day <= 9) return "hajj";
	if (h.month === 12 && h.day <= 13) return "adha";
	return null;
}
var ownsPiece = (id) => shopHas(`fg:${id}`);
/** Pieces earned by now and not given yet (streaks reached, the season on). */
function earnedPieces(now = /* @__PURE__ */ new Date()) {
	const best = Math.max(streak(now).best, streak(now).days);
	const season = seasonNow(now);
	const qadr = (season === "ramadan" || season === "fitr") && WARDROBE["bg:12"] && !ownsPiece("bg:12") && nightsKept(now) >= 5;
	return Object.entries(WARDROBE).filter(([id, p]) => {
		if (ownsPiece(id)) return false;
		const n = STREAK[p.how];
		return n ? best >= n : p.how === season || p.how === "qadr" && qadr;
	}).map(([id]) => id);
}
/** Gives a piece (a claim, a prize); false when it was already there. */
var grantPiece = (id) => shopAdd(`fg:${id}`, 0);
/** How far a streak piece is (days so far / days needed), for the builder's locked tiles. */
function streakNeed(how) {
	return STREAK[how] ?? null;
}
//#endregion
export { seasonNow as a, ownsPiece as i, grantPiece as n, streakNeed as o, hijri as r, earnedPieces as t };
