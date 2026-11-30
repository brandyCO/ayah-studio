import { d as localMsg } from "./i18n-BgKUMknB.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { g as claimGoal } from "./journey-DH50JNp1.js";
import { $ as wallet, B as shopHas, et as Offline, nt as sendLater, tt as isOffline, z as shopAdd } from "./garden-gyDagufg.js";
//#region src/together/lightGifts.ts
async function rpc(fn, args = {}) {
	if (navigator.onLine === false) throw new Offline("offline");
	const { data, error, status } = await (await supabase()).rpc(fn, args);
	if (error) throw status === 0 ? new Offline(localMsg(error.message)) : new Error(localMsg(error.message));
	return data;
}
/** Sends a gift now, or with no connection keeps it to send when back online (outbox.ts) with its Light held,
*  so it cannot be spent twice. Resolves true when sent now, false when it waits. */
async function send(args, price) {
	try {
		const id = await rpc("rank_gift_send", args);
		shopAdd(`gf:${id}`, price);
		return true;
	} catch (e) {
		if (!isOffline(e)) throw e;
		sendLater(`gift:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, "rank_gift_send", args, void 0, price);
		return false;
	}
}
var GIFT_LIGHT = [
	25,
	50,
	100,
	200
];
/** Sends Light; throws when it cannot (not enough Light, not friends, 3 today). False: it waits for a connection. */
async function giftLight(pid, n) {
	if (wallet() < n) throw new Error("need");
	return send({
		who: pid,
		amount: n,
		piece: null
	}, n);
}
/** Sends a piece (its shop id, e.g. `rm:olive`) at its price. False: it waits for a connection. */
async function giftPiece(pid, piece, price) {
	if (wallet() < price) throw new Error("need");
	return send({
		who: pid,
		amount: 0,
		piece
	}, price);
}
var KEY = "giftsWaiting";
/** Gifts waiting for me (also counted on this device for the inbox bell). */
async function myGifts() {
	if (!account()) return [];
	const list = await rpc("rank_my_gifts");
	try {
		localStorage.setItem(KEY, JSON.stringify({
			who: account().id,
			n: list.length
		}));
	} catch {}
	window.dispatchEvent(new Event("rank-cache"));
	return list;
}
function giftsWaiting() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return v && v.who === account()?.id ? v.n | 0 : 0;
	} catch {
		return 0;
	}
}
/** Opens a gift once: its Light is claimed, its piece kept. False when it was opened already. */
async function openGift(g) {
	const r = await rpc("rank_gift_open", { gift: g.id });
	if (!r) return false;
	if (r.light > 0) claimGoal(`gift:${g.id}`, r.light);
	if (r.item && !shopHas(r.item)) shopAdd(r.item, 0);
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		if (v) localStorage.setItem(KEY, JSON.stringify({
			...v,
			n: Math.max(0, (v.n | 0) - 1)
		}));
	} catch {}
	window.dispatchEvent(new Event("rank-cache"));
	return true;
}
//#endregion
export { myGifts as a, giftsWaiting as i, giftLight as n, openGift as o, giftPiece as r, GIFT_LIGHT as t };
