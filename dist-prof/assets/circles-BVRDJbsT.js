import { i as errMsg } from "./i18n-BgKUMknB.js";
import { d as shareableLink } from "./native-CXvNFce-.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
//#region src/together/circles.ts
/** A readable message from a Supabase/Postgres error. */
/** An error's message for the user (in Arabic when the interface is Arabic). */
var errorText = (e) => errMsg(e);
async function rpc(fn, args) {
	const { data, error } = await (await supabase()).rpc(fn, args);
	if (error) throw new Error(errorText(error));
	return data;
}
var CACHE_KEY = "circles";
var cache = null;
function writeCache(circles) {
	const a = account();
	if (!a) return;
	cache = {
		user: a.id,
		circles
	};
	try {
		localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
	} catch {}
	window.dispatchEvent(new Event("circles-changed"));
}
/** Loads all the user's circles with their members. */
async function loadCircles() {
	const sb = await supabase();
	const { data: circles, error } = await sb.from("circles").select("*").order("created_at");
	if (error) throw new Error(errorText(error));
	const ids = circles.map((c) => c.id);
	if (!ids.length) {
		writeCache([]);
		return [];
	}
	const { data: members, error: e1 } = await sb.from("circle_members").select("*").in("circle_id", ids).order("joined_at");
	if (e1) throw new Error(errorText(e1));
	const out = circles.map((circle) => ({
		circle,
		members: members.filter((m) => m.circle_id === circle.id)
	}));
	writeCache(out);
	return out;
}
var joinCircle = (code, memberName) => rpc("join_circle", {
	code,
	member_name: memberName
});
var leaveCircle = (c) => rpc("leave_circle", { c });
var deleteCircle = (c) => rpc("delete_circle", { c });
async function previewCircle(code) {
	return (await rpc("circle_preview", { code }))?.[0] ?? null;
}
var inviteLink = (code) => shareableLink(`#/join/${code}`);
//#endregion
export { leaveCircle as a, joinCircle as i, errorText as n, loadCircles as o, inviteLink as r, previewCircle as s, deleteCircle as t };
