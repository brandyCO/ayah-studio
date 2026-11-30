import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { d as reelReciter, v as setReelReciter } from "./prefs-Dousdwez.js";
import { d as reciterPickerLabel, n as RECITERS, o as groupRecordings } from "./reciters-CcksF1jw.js";
import { i as stopSample, n as recordingChips, r as sampleButton, t as reciterSearchBox } from "./recordings-CeLF9wbD.js";
import "./langs-Bm28ittb.js";
import "./themePicker-Bs9Gttig.js";
//#region src/ui/welcome.ts
/** The first time anything is played: pick a voice (the default is already picked), then it plays.
*  Asked once per device; someone who already chose a reciter (or synced one) is never asked. */
function askReciterFirst(play) {
	let asked = false;
	try {
		asked = !!localStorage.getItem("reciterAsked") || !!localStorage.getItem("reelReciter");
	} catch {
		asked = true;
	}
	if (asked) return play();
	try {
		localStorage.setItem("reciterAsked", "1");
	} catch {}
	let chosen = reelReciter(7);
	const list = h("div", { class: "welcome-list scroll" });
	const paint = () => list.replaceChildren(...groupRecordings(RECITERS).map((g) => {
		const r = g.find((x) => x.id === chosen) ?? g[0];
		const on = g.some((x) => x.id === chosen);
		const pick = (x) => {
			haptic();
			chosen = x.id;
			paint();
		};
		return h("div", { class: "rec-group" }, h("button", {
			class: `welcome-option${on ? " on" : ""}`,
			"aria-pressed": String(on),
			onclick: () => pick(r)
		}, h("span", { class: "welcome-name" }, g.length > 1 ? r.name : reciterPickerLabel(r)), sampleButton(r)), recordingChips(g, chosen, pick));
	}));
	paint();
	const search = reciterSearchBox(list, t("ed.reciter-search"));
	search.classList.add("welcome-search");
	new MutationObserver(() => search.dispatchEvent(new Event("input"))).observe(list, { childList: true });
	const card = h("div", {
		class: "tour-card welcome-card",
		role: "group"
	});
	const overlay = h("div", {
		class: "tour welcome",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("welcome.reciter")
	}, card);
	const finish = (go) => {
		stopSample();
		setReelReciter(chosen);
		overlay.classList.add("out");
		window.setTimeout(() => overlay.remove(), 400);
		if (go) play();
	};
	card.append(h("div", { class: "tour-step welcome-step" }, h("h2", {}, t("welcome.reciter")), h("p", {}, t("welcome.reciterText")), h("div", { class: "welcome-reciters" }, search, list)), h("div", { class: "tour-buttons" }, h("button", {
		class: "chip",
		onclick: () => finish(false)
	}, t("common.close")), h("button", {
		class: "primary brand-btn",
		onclick: () => finish(true)
	}, icon("play", 18), " ", t("welcome.listen"))));
	document.body.append(overlay);
}
//#endregion
export { askReciterFirst };
