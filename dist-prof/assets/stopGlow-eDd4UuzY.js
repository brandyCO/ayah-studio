import { _ as t, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { r as stopShown } from "./stopped-DnksAsED.js";
import { t as fe } from "./front-BN6Y0dwF.js";
//#region src/ui/stopGlow.ts
function showStop(area, pageEl, meta, st, listen) {
	const words = [...pageEl.querySelectorAll(`.w[data-s="${st.s}"][data-a="${st.a}"]`)];
	if (!words.length) return;
	stopShown();
	area.querySelector(".stop-pill")?.remove();
	for (const w of words) w.classList.add("stop-here");
	const end = () => {
		for (const w of words) w.classList.add("stop-out");
		pill.classList.add("out");
		setTimeout(() => {
			for (const w of words) w.classList.remove("stop-here", "stop-out");
			pill.remove();
		}, 900);
		clearTimeout(timer);
		area.removeEventListener("pointerdown", onDown, true);
	};
	const onDown = (e) => {
		if (!e.target.closest?.(".stop-pill")) end();
	};
	const ref = uiRef(meta[st.s - 1], st.a, st.a);
	const pill = h("div", {
		class: "stop-pill",
		role: "status"
	}, h("span", {
		class: "stop-dot",
		"aria-hidden": "true"
	}), h("span", { class: "stop-txt" }, h("b", {}, fe("stop.here")), h("span", {}, ref)), st.how === "listen" ? h("button", {
		class: "chip on stop-go",
		onclick: () => {
			haptic(10);
			end();
			listen(st.s, st.a);
		}
	}, icon("play", 16), fe("stop.listen")) : "", h("button", {
		class: "icon-btn stop-x",
		"aria-label": t("common.close"),
		onclick: end
	}, icon("close", 16)));
	area.append(pill);
	area.addEventListener("pointerdown", onDown, true);
	const timer = window.setTimeout(end, st.how === "listen" ? 9e3 : 6e3);
}
//#endregion
export { showStop };
