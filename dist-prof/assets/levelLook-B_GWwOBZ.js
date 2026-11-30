import { n as h } from "./dom-DKhyu8gd.js";
import { o as lookBand } from "./xp-BAT43tP9.js";
//#region src/ui/levelLook.ts
/** Dresses a character element (an actor's `el`, or any box holding the drawing) for `level`. */
function withLevel(el, level) {
	const band = lookBand(level);
	el.querySelectorAll(":scope > .lv-deco").forEach((d) => d.remove());
	for (const c of [...el.classList]) if (c.startsWith("lv-b")) el.classList.remove(c);
	if (!band) return el;
	el.classList.add("lv", `lv-b${band}`);
	const deco = h("span", {
		class: "lv-deco",
		"aria-hidden": "true"
	}, h("i", { class: "lv-ground" }), band >= 2 ? h("i", { class: "lv-halo" }) : "", band >= 5 ? h("i", { class: "lv-rays" }) : "", band >= 3 ? h("i", { class: "lv-orbit" }, h("b", {}), h("b", {})) : "");
	el.prepend(deco);
	return el;
}
//#endregion
export { withLevel as t };
