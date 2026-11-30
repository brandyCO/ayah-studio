import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { b as parse, f as bustMarkup } from "./figure-DfeiMjwb.js";
import { r as levelOf, s as myXp } from "./xp-BAT43tP9.js";
import { t as daysOpened } from "./reveal-DWLB120N.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { l as reduced, p as stagger, u as rise } from "./juice-yzn13Wje.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
import { t as flame } from "./flame-KPLhSS4M.js";
import { t as miniArt } from "./unlock-DnNWwcW0.js";
//#region src/ui/coming.ts
var ICON = {
	listen: "listen",
	icon: "star"
};
var REVEAL = [
	"shop",
	"room",
	"wardrobe"
];
function steps() {
	const n = Math.max(1, daysOpened());
	const st = streak();
	const lv = levelOf(myXp());
	const byDay = (id, day) => ({
		id,
		day,
		reached: n >= day,
		today: n === day,
		left: day - n
	});
	return [
		byDay("flame", 1),
		byDay("listen", 2),
		byDay("shop", 3),
		byDay("room", 4),
		byDay("wardrobe", 5),
		{
			id: "fire",
			day: 7,
			reached: st.best >= 7,
			today: false,
			progress: fe("co.fireLeft", { n: Math.min(7, st.days) })
		},
		{
			id: "icon",
			reached: lv >= 5,
			today: false,
			progress: fe("co.level", { n: Math.min(5, lv) })
		}
	];
}
/** Something still to look forward to in the first week (Me keeps its card while true). */
var ahead = () => daysOpened() <= 8 && steps().some((s) => !s.reached && s.id !== "icon");
/** What comes tomorrow, if anything (the unlock moment's card and the day-before pop-up name it). */
function tomorrow() {
	return steps().find((s) => !s.reached && (s.left === 1 || s.id === "fire" && streak().days === 6 && !streak().litToday)) ?? null;
}
var stepTitle = (id) => fe(`co.${id}`);
function art(s) {
	const box = h("span", {
		class: "co-art",
		"aria-hidden": "true"
	});
	if (REVEAL.includes(s.id)) box.append(miniArt(s.id));
	else if (s.id === "flame" || s.id === "fire") box.append(flame(s.id === "fire" ? 3 : 1, 44, true));
	else box.append(icon(ICON[s.id] ?? "star", 26));
	if (!s.reached) box.append(h("span", { class: "co-lock" }, icon("lock", 14)));
	return box;
}
function when(s) {
	if (s.reached) return s.today ? fe("co.today") : "";
	if (s.left !== void 0 && s.left > 0) return s.left === 1 ? fe("co.tomorrow") : fe("co.inDays", { n: s.left });
	return s.progress ?? "";
}
/** The path itself (the sheet and the onboarding both use it). */
function comingPath(compact = false) {
	const list = steps();
	const code = myFigureCode();
	const f = code ? parse(code) : null;
	const here = list.findIndex((s) => s.today) >= 0 ? list.findIndex((s) => s.today) : list.findIndex((s) => !s.reached);
	const items = list.map((s, i) => {
		const state = s.today ? "today" : s.reached ? "done" : i === here ? "next" : "later";
		const tag = s.day ? fe("co.day", { n: s.day }) : fe("co.anytime");
		const li = h("li", { class: `co-step s-${state} k-${s.id}` }, h("span", { class: "co-node" }, art(s), s.reached && !s.today ? h("span", { class: "co-tick" }, icon("check", 12)) : ""), h("span", { class: "co-txt" }, h("small", { class: "co-tag" }, tag), h("b", {}, stepTitle(s.id)), compact ? "" : h("span", { class: "co-sub" }, fe(`co.${s.id}Text`))), h("span", { class: "co-when" }, when(s)));
		if (i === here && f) {
			const me = h("span", {
				class: "co-me",
				"aria-hidden": "true"
			});
			me.innerHTML = `<svg viewBox="1 1 38 38">${bustMarkup(f, 18)}</svg>`;
			li.append(me);
		}
		return li;
	});
	const ol = h("ol", { class: `co-path${compact ? " compact" : ""}` }, ...items);
	if (!reduced()) requestAnimationFrame(() => stagger(items, (el, delay) => rise(el, 18, {
		delay,
		feel: "bouncy"
	}), 60, 80));
	return ol;
}
/** The full sheet. `teaser`: the step to name at the top ("Tomorrow: your room"). */
function openComing(teaser = null) {
	if (document.querySelector("dialog.co")) return;
	const done = () => {
		haptic(8);
		d.close();
	};
	const d = h("dialog", {
		class: "co",
		"aria-label": fe("co.title")
	}, h("header", { class: "co-head" }, h("button", {
		class: "icon-btn co-x",
		"aria-label": fe("co.close"),
		onclick: done
	}, icon("close", 22)), teaser ? h("p", { class: "co-kicker" }, fe("co.tomorrowIs", { what: stepTitle(teaser.id) })) : "", h("h2", {}, fe("co.title")), h("p", { class: "muted" }, fe("co.sub"))), comingPath(), h("footer", { class: "co-foot" }, h("button", {
		class: "primary brand-btn",
		onclick: done
	}, fe("co.close"))));
	d.addEventListener("close", () => d.remove());
	window.addEventListener("hashchange", () => d.open && d.close(), { once: true });
	document.body.append(d);
	d.showModal();
}
/** The pop-up, once, on the day before an unlock (not on a day that has its own unlock moment). */
function comingPopup(newReveal) {
	if (newReveal) return;
	const t = tomorrow();
	if (!t) return;
	const day = (/* @__PURE__ */ new Date()).toDateString();
	try {
		if (localStorage.getItem("comingShown") === day) return;
		localStorage.setItem("comingShown", day);
	} catch {
		return;
	}
	if (document.querySelector("dialog[open], .cel")) return;
	openComing(t);
}
/** Me's small card while anything is ahead: the next stop and when. */
function comingCard() {
	if (!ahead()) return "";
	const next = steps().find((s) => !s.reached && s.id !== "icon");
	if (!next) return "";
	return h("button", {
		class: "me-card co-card",
		onclick: () => openComing()
	}, h("span", { class: "co-card-art" }, art(next)), h("span", { class: "co-card-txt" }, h("small", {}, fe("co.title")), h("b", {}, fe("co.next", {
		what: stepTitle(next.id),
		when: when(next)
	}))), icon("right", 18));
}
//#endregion
export { ahead, art, comingCard, comingPath, comingPopup, openComing, stepTitle, steps, tomorrow };
