import { o as addDays } from "./journey-DH50JNp1.js";
import { o as rankWeek } from "./rankDay-DEGU64ki.js";
//#region src/data/limited.ts
var LIMITED = [
	"fr:14",
	"rm:madinah",
	"fr:15",
	"rm:chandelier",
	"fr:16",
	"rm:fountain",
	"fr:17",
	"rm:silk",
	"fr:18",
	"rm:medallion",
	"fr:19",
	"rm:brocade"
];
var index = (week) => Math.round((Date.parse(`${week}T12:00Z`) - Date.parse("2026-11-09T12:00Z")) / 6048e5);
/** This ranked week's first day (Saturday; it ends at Friday's Maghrib). */
var thisWeek = () => rankWeek();
var limitedNow = (week) => LIMITED[(index(week) % LIMITED.length + LIMITED.length) % LIMITED.length];
/** Weeks until a limited piece is sold again (0 = this week), −1 for a piece that is not limited. */
function limitedIn(id, week) {
	for (let i = 0; i < LIMITED.length; i++) if (limitedNow(addDays(week, i * 7)) === id) return i;
	return -1;
}
//#endregion
export { limitedNow as n, thisWeek as r, limitedIn as t };
