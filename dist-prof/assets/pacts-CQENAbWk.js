import { d as localMsg } from "./i18n-BgKUMknB.js";
import { d as shareableLink } from "./native-CXvNFce-.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { et as dayKey, g as claimGoal } from "./journey-DH50JNp1.js";
import { s as nightKey } from "./duas-CpfHGyv3.js";
//#region src/together/pacts.ts
async function rpc(fn, args = {}) {
	const { data, error } = await (await supabase()).rpc(fn, args);
	if (error) throw new Error(localMsg(error.message));
	return data;
}
var pactLink = (code) => shareableLink(`#/bp/${code}`);
var myPacts = () => rpc("my_pacts", { d: dayKey() });
var createPact = () => rpc("pact_create", { d: dayKey() });
var joinPact = (code) => rpc("pact_join", {
	p_code: code.trim().toLowerCase(),
	d: dayKey()
});
var leavePact = (id) => rpc("pact_leave", { pid: id });
var pactPreview = (code) => rpc("pact_preview", { p_code: code.trim().toLowerCase() });
async function claimPact(p) {
	const r = await rpc("pact_claim", { pid: p.id });
	if (r) claimGoal(`bp:${p.id}`, r.light);
	return r;
}
/** Tonight's bedtime du'a were said: marks the night in every running pact (now, or when next possible). */
async function markTonight(night = nightKey()) {
	try {
		localStorage.setItem("pactMark", night);
	} catch {}
	await flushPactMark();
}
async function flushPactMark() {
	let night = null;
	try {
		night = localStorage.getItem("pactMark");
	} catch {}
	if (!night || !account()) return;
	try {
		await rpc("pact_mark", { d: night });
		localStorage.removeItem("pactMark");
	} catch {
		if (night < dayKey(/* @__PURE__ */ new Date(Date.now() - 1728e5))) try {
			localStorage.removeItem("pactMark");
		} catch {}
	}
}
//#endregion
export { leavePact as a, pactLink as c, joinPact as i, pactPreview as l, createPact as n, markTonight as o, flushPactMark as r, myPacts as s, claimPact as t };
