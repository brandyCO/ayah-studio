import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { p as allDays } from "./journey-DH50JNp1.js";
import { j as setGoals, w as goals } from "./goals-BgaaXTVt.js";
import "./goalName-Bwbr9vSu.js";
//#region src/ui/firstSteps.ts
var WHYS = [
	"read",
	"memorise",
	"understand",
	"reels",
	"dhikr"
];
var WHY_IC = {
	read: "book",
	memorise: "sprout",
	understand: "translation",
	reels: "film",
	dhikr: "beads"
};
/** What the user said brought them here (synced like any setting; empty when skipped or not asked). */
function whyHere() {
	try {
		const v = JSON.parse(localStorage.getItem("whyHere") ?? "[]");
		return Array.isArray(v) ? v.filter((x) => WHYS.includes(x)) : [];
	} catch {
		return [];
	}
}
/** The goals a pace sets, leaned towards what the user came for (never lower than the pace). */
function tailor(why) {
	if (!why.length) return;
	const g = goals();
	if (why.includes("memorise")) {
		g.memorise = Math.max(g.memorise, 1);
		g.lessons = Math.max(g.lessons, 1);
	}
	if (why.includes("reels")) g.weekly.reels = Math.max(g.weekly.reels, 1);
	if (why.includes("dhikr")) {
		g.adhkar = true;
		g.duas = Math.max(g.duas, 3);
	}
	setGoals(g);
}
/** Keeps the answers to "What brings you here?" (an empty list = asked and skipped). */
function saveWhy(why) {
	try {
		localStorage.setItem("whyHere", JSON.stringify(why));
	} catch {}
}
/** Me, on the 2nd and 3rd day the app was opened: one thing to try. Null on other days or once dismissed. */
function dayCard() {
	const opened = Object.entries(allDays()).filter(([, r]) => r.o).length;
	if (opened !== 2 && opened !== 3) return null;
	let seen = 0;
	try {
		seen = Number(localStorage.getItem("dayCard") ?? 0);
	} catch {}
	if (seen >= opened) return null;
	const dismiss = () => {
		try {
			localStorage.setItem("dayCard", String(opened));
		} catch {}
		card.remove();
	};
	const two = opened === 2;
	const card = h("section", { class: "me-card day-card" }, h("span", { class: "day-card-n" }, t("fs.day", { n: opened })), h("b", {}, t(two ? "fs.day2Title" : "fs.day3Title")), h("p", { class: "muted small" }, t(two ? "fs.day2Text" : "fs.day3Text")), h("div", { class: "chips" }, h("a", {
		class: "chip on",
		href: two ? "#/" : "#/drafts",
		onclick: dismiss
	}, t(two ? "fs.day2Go" : "fs.day3Go")), h("button", {
		class: "chip",
		onclick: dismiss
	}, t("fs.notNow"))));
	return card;
}
//#endregion
export { tailor as a, saveWhy as i, WHY_IC as n, whyHere as o, dayCard as r, WHYS as t };
