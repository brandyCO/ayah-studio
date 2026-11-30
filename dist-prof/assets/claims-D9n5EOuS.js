import { S as earnedBadges, m as badgeClaimed, w as goalClaimed } from "./journey-DH50JNp1.js";
import { F as weekGoals, M as todayGoals, N as weekAllId, P as weekClaimed } from "./goals-BgaaXTVt.js";
//#region src/data/claims.ts
function pendingRewards(now = /* @__PURE__ */ new Date()) {
	const out = [];
	const list = todayGoals(now);
	for (const g of list) if (g.done >= g.target && !goalClaimed(g.id, now)) out.push({
		kind: "goal",
		goal: g
	});
	if (list.length > 1 && list.every((g) => g.done >= g.target) && !goalClaimed("all", now)) out.push({ kind: "all" });
	const wk = weekGoals(now);
	for (const g of wk) if (g.done >= g.target && !weekClaimed(g.id, now)) out.push({
		kind: "goal",
		goal: g
	});
	if (wk.length > 1 && wk.every((g) => g.done >= g.target) && !weekClaimed(weekAllId(now), now)) out.push({ kind: "weekAll" });
	const got = earnedBadges();
	for (const id of Object.keys(got)) if (/^[a-z0-9]+-[0-4]$/.test(id) && !badgeClaimed(id)) out.push({
		kind: "badge",
		id
	});
	return out;
}
/** Which animation a badge gets: the streak flame, the Khatm, the grand rosette, or the medallion. */
var badgeMoment = (b) => b.fam === "streak" ? "flame" : b.step >= 2 || [
	"surahs",
	"juz",
	"trees"
].includes(b.fam) ? "rosette" : "medal";
//#endregion
export { pendingRewards as n, badgeMoment as t };
