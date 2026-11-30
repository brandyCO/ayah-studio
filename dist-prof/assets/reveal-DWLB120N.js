import { t as account } from "./auth-DVcxtb_2.js";
import { p as allDays } from "./journey-DH50JNp1.js";
//#region src/data/reveal.ts
var ORDER = [
	"shop",
	"room",
	"wardrobe"
];
var FROM = 3;
/** Days of the first week passed: the days the app was opened, or (signed in) the days since the account was made,
*  whichever is more (owner 2026-11-24: someone who signs in on a new phone is not new). */
var daysOpened = () => Math.max(Object.values(allDays()).filter((r) => r.o).length, accountDays());
function accountDays() {
	const at = Date.parse(account()?.created ?? "");
	if (!Number.isFinite(at)) return 0;
	const a = new Date(at), now = /* @__PURE__ */ new Date();
	const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
	return Math.max(0, Math.round((day(now) - day(a)) / 864e5)) + 1;
}
function seen() {
	try {
		const v = JSON.parse(localStorage.getItem("revealSeen") ?? "[]");
		return Array.isArray(v) ? v : [];
	} catch {
		return [];
	}
}
/** Tiles taken in the seven days of gifts (data/weekGift.ts): day 3's gift opens the shop, 4 the room, 5 the wardrobe. */
var giftsGot = () => {
	try {
		const v = JSON.parse(localStorage.getItem("weekGift") ?? "{}");
		return v.old ? 0 : v.got ?? 0;
	} catch {
		return 0;
	}
};
/** Whether this part of the app is shown yet. */
var revealed = (k) => Math.max(daysOpened(), giftsGot()) >= FROM + ORDER.indexOf(k) || seen().includes(k);
/** The part that just appeared and has not been introduced yet (at most one; everything once day 5 has passed). */
function newReveal() {
	const n = Math.max(daysOpened(), giftsGot());
	if (daysOpened() > FROM + ORDER.length) return null;
	const s = seen();
	return ORDER.find((k) => n >= FROM + ORDER.indexOf(k) && !s.includes(k)) ?? null;
}
function markRevealed(k) {
	try {
		localStorage.setItem("revealSeen", JSON.stringify([.../* @__PURE__ */ new Set([...seen(), k])]));
	} catch {}
}
//#endregion
export { revealed as i, markRevealed as n, newReveal as r, daysOpened as t };
