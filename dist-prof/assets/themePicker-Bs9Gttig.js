import { _ as t, v as tOr } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { l as setTheme, n as THEMES, p as themeId, s as rgba } from "./theme-k6MlSVrf.js";
//#region src/ui/themePicker.ts
/** The live preview and the grid of themes. */
function themeChooser(quiet = false) {
	const grid = h("div", { class: "theme-grid" });
	const tiles = THEMES.map((x) => {
		const name = tOr(`theme.${x.id}`, x.name);
		const tile = h("button", {
			class: `theme-tile${x.id === themeId() ? " on" : ""}`,
			"aria-pressed": String(x.id === themeId()),
			"aria-label": name,
			style: `--tg: linear-gradient(135deg, ${x.neon.join(", ")}); --tf: linear-gradient(45deg, ${x.fill.join(", ")}); --tglow: ${rgba(x.neon[0], .55)}`,
			onclick: () => {
				haptic();
				setTheme(x.id);
				for (const el of grid.querySelectorAll(".theme-tile")) {
					el.classList.toggle("on", el === tile);
					el.setAttribute("aria-pressed", String(el === tile));
				}
				if (!quiet) toast(t("theme.applied", { name }));
			}
		}, h("span", {
			class: "theme-swatch",
			"aria-hidden": "true"
		}, h("span", { class: "theme-pill" })), h("span", { class: "theme-name" }, name));
		return tile;
	});
	grid.append(...tiles);
	return [h("div", { class: "theme-preview" }, h("span", { class: "brand-name theme-brand" }, "ayah studio"), h("button", {
		class: "primary brand-btn",
		tabindex: "-1",
		"aria-hidden": "true"
	}, t("theme.sample")), h("div", {
		class: "export-bar theme-bar",
		"aria-hidden": "true"
	}, h("div", {}))), grid];
}
function openThemePicker() {
	const d = h("dialog", { class: "sheet bottom theme-sheet" });
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	d.append(h("div", { class: "sheet-head" }, h("h2", {}, t("theme.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("p", { class: "muted small" }, t("theme.note")), ...themeChooser());
	document.body.append(d);
	d.showModal();
}
//#endregion
export { themeChooser as n, openThemePicker as t };
