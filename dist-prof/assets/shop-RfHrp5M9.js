import { B as revive } from "./journey-DH50JNp1.js";
import { $ as wallet, B as shopHas, H as spent, V as shopIds, z as shopAdd } from "./garden-gyDagufg.js";
import { n as limitedNow } from "./limited-DsSdRRjf.js";
//#region src/data/shop.ts
var FREEZE_PRICE = 250;
var FREEZE_MAX = 3;
var LIMITED_PRICES = [
	600,
	700,
	800,
	900,
	1200,
	1500
];
/** Profile effects 1–12 (src/ui/deco/effects.ts FX has the same prices). */
var FX_PRICES = [
	300,
	500,
	600,
	900,
	1e3,
	1200,
	2e3,
	2200,
	2400,
	3500,
	3500,
	3500
];
var range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
var ITEMS = [
	...range(24, 31).map((n) => ({
		id: `av:${n}`,
		kind: "avatar",
		ref: n,
		price: 150
	})),
	{
		id: "fr:1",
		kind: "frame",
		ref: 1,
		price: 200
	},
	{
		id: "fr:2",
		kind: "frame",
		ref: 2,
		price: 250
	},
	{
		id: "fr:3",
		kind: "frame",
		ref: 3,
		price: 400
	},
	...range(32, 35).map((n) => ({
		id: `av:${n}`,
		kind: "avatar",
		ref: n,
		win: "sun"
	})),
	{
		id: "fr:4",
		kind: "frame",
		ref: 4,
		win: "sun"
	},
	{
		id: "fr:5",
		kind: "frame",
		ref: 5,
		win: "p1"
	},
	{
		id: "fr:6",
		kind: "frame",
		ref: 6,
		win: "p2"
	},
	{
		id: "fr:7",
		kind: "frame",
		ref: 7,
		win: "p3"
	},
	...[
		"w1",
		"w3",
		"w5",
		"w10"
	].map((w, i) => ({
		id: `av:${36 + i}`,
		kind: "avatar",
		ref: 36 + i,
		win: w
	})),
	...range(40, 51).map((n) => ({
		id: `av:${n}`,
		kind: "avatar",
		ref: n,
		win: "week"
	})),
	...range(8, 13).map((n) => ({
		id: `fr:${n}`,
		kind: "frame",
		ref: n,
		win: "week"
	})),
	...LIMITED_PRICES.map((p, i) => ({
		id: `fr:${14 + i}`,
		kind: "frame",
		ref: 14 + i,
		price: p,
		limited: true
	})),
	...range(20, 25).map((n) => ({
		id: `fr:${n}`,
		kind: "frame",
		ref: n,
		win: "friday"
	})),
	...[
		29,
		30,
		31,
		35,
		36,
		37
	].map((n) => ({
		id: `fr:${n}`,
		kind: "frame",
		ref: n,
		price: 2e3
	})),
	...[
		26,
		27,
		28,
		32,
		33,
		34
	].map((n) => ({
		id: `fr:${n}`,
		kind: "frame",
		ref: n,
		price: 3500
	})),
	...FX_PRICES.map((p, i) => ({
		id: `fx:${i + 1}`,
		kind: "effect",
		ref: i + 1,
		price: p
	})),
	...range(52, 54).map((n) => ({
		id: `av:${n}`,
		kind: "avatar",
		ref: n,
		price: 2e3
	})),
	...range(55, 57).map((n) => ({
		id: `av:${n}`,
		kind: "avatar",
		ref: n,
		price: 3500
	}))
];
/** The week's prize for a place, as the server gives it (rank_prize_item; week 0 = 2026-11-09). */
function weekPrize(week, place) {
	const k = (Math.round((Date.parse(`${week}T12:00Z`) - Date.parse("2026-11-09T12:00Z")) / 6048e5) % 12 + 12) % 12;
	return place === 1 ? `av:${40 + k}` : place === 2 || place === 3 ? `fr:${8 + k % 6}` : null;
}
/** Weeks until a weekly prize comes round (0 = this week). */
function weeksUntil(id, week) {
	for (let i = 0; i < 12; i++) {
		const d = new Date(Date.parse(`${week}T12:00Z`) + i * 6048e5).toISOString().slice(0, 10);
		if (weekPrize(d, 1) === id || weekPrize(d, 2) === id) return i;
	}
	return -1;
}
var won = (w, x) => w === "week" || w === "friday" ? false : w === "sun" ? x.bestTier >= 4 : w[0] === "p" ? x.bestPlace !== null && x.bestPlace <= Number(w.slice(1)) : x.wins >= Number(w.slice(1));
/** Owned: free (the first 24 avatars, the tier ring), bought, or won. */
function owns(kind, ref, x) {
	if (kind === "avatar" ? ref < 24 : ref === 0) return true;
	const it = ITEMS.find((i) => i.kind === kind && i.ref === ref);
	if (!it) return false;
	return it.win === "friday" ? shopHas(it.id) : it.win === "week" ? !!x.items?.includes(it.id) : it.win ? won(it.win, x) : shopHas(it.id);
}
/** Light left to spend: all earned (every device) minus the garden's and the shop's purchases. */
var lightLeft = wallet;
function buy(it, week) {
	if (!it.price || it.win || shopHas(it.id) || lightLeft() < it.price) return false;
	if (it.limited && (!week || limitedNow(week) !== it.id)) return false;
	return shopAdd(it.id, it.price);
}
var bankedFreezes = () => Math.max(0, shopIds("fz:").length - shopIds("fu:").length);
function buyFreeze() {
	if (bankedFreezes() >= 3 || lightLeft() < 250) return false;
	return shopAdd(`fz:${Date.now().toString(36)}`, 250);
}
/** A freeze won in Ranks (once per prize). */
var keepFreeze = (id) => shopAdd(`fz:${id}`, 0);
/** Relights a flame that went out with kept freezes, one per missed day. */
function useFreezes(days) {
	if (!days.length || bankedFreezes() < days.length) return false;
	for (const d of days) shopAdd(`fu:${d}`, 0);
	revive(days);
	return true;
}
var LAMP_AT = [
	500,
	2e3,
	5e3,
	15e3
];
var lampOf = (n = spent()) => LAMP_AT.filter((x) => n >= x).length;
/** Light still to spend for the next lamp, or null at diamond. */
var lampNext = (n = spent()) => {
	const x = LAMP_AT.find((v) => n < v);
	return x === void 0 ? null : x - n;
};
//#endregion
export { won as _, LAMP_AT as a, buyFreeze as c, lampOf as d, lightLeft as f, weeksUntil as g, weekPrize as h, ITEMS as i, keepFreeze as l, useFreezes as m, FREEZE_PRICE as n, bankedFreezes as o, owns as p, FX_PRICES as r, buy as s, FREEZE_MAX as t, lampNext as u };
