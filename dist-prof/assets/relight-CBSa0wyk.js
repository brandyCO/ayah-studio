const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BLNUsuAl.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { _ as t, d as localMsg } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { u as toast } from "./dom-DKhyu8gd.js";
import { d as shareableLink, i as isNative } from "./native-CXvNFce-.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { B as revive, W as streak } from "./journey-DH50JNp1.js";
//#region src/together/relight.ts
async function rpc(fn, args = {}) {
	const { data, error } = await (await supabase()).rpc(fn, args);
	if (error) throw new Error(localMsg(error.message));
	return data;
}
var firstName = () => (account()?.name ?? "").trim().split(/\s+/)[0]?.slice(0, 40) || "A friend";
var relightLink = (code) => shareableLink(`#/relight/${code}`);
/** Asks for a relight of the flame that went out and opens the share sheet. */
async function askRelight() {
	const lost = streak().lost;
	if (!lost || !account()) return;
	const code = await rpc("ask_relight", {
		my_name: firstName(),
		streak_days: lost.n,
		missed_days: lost.days.slice(-3)
	});
	try {
		localStorage.setItem("relightAsked", JSON.stringify({
			code,
			at: Date.now()
		}));
	} catch {}
	const url = relightLink(code);
	const text = t("rl.shareText", { n: lost.n });
	try {
		if (isNative()) {
			const { Share } = await __vitePreload(async () => {
				const { Share } = await import("./esm-BLNUsuAl.js");
				return { Share };
			}, __vite__mapDeps([0,1,2]), import.meta.url);
			await Share.share({
				title: t("rl.shareTitle"),
				text,
				url,
				dialogTitle: t("rl.shareTitle")
			});
			return;
		}
		if (navigator.share) {
			await navigator.share({
				title: t("rl.shareTitle"),
				text,
				url
			});
			return;
		}
	} catch (e) {
		if (e.name === "AbortError") return;
	}
	try {
		await navigator.clipboard.writeText(`${text}\n${url}`);
		toast(t("rl.copied"));
	} catch {
		toast(url);
	}
}
/** Has an ask been made recently (so the app looks for a relight)? */
var askedRecently = () => {
	try {
		const v = JSON.parse(localStorage.getItem("relightAsked") ?? "null");
		return !!v && Date.now() - Number(v.at) < 2592e5;
	} catch {
		return false;
	}
};
/** Takes relights given by friends into the journey (on start, on resume, on Me). */
async function takeRelights() {
	if (!account() || !askedRecently()) return;
	try {
		const list = await rpc("take_relights");
		for (const r of list) {
			revive(r.missed);
			toast(t("rl.relitBy", { name: r.helper || t("rl.aFriend") }));
		}
		if (list.length) localStorage.removeItem("relightAsked");
	} catch {}
}
var relightPreview = (code) => rpc("relight_preview", { code });
var giveRelight = (code) => rpc("give_relight", {
	code,
	my_name: firstName()
});
//#endregion
export { takeRelights as a, relightPreview as i, giveRelight as n, relightLink as r, askRelight as t };
