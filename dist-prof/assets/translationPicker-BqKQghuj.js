import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { i as translationGroups } from "./translations-B1_eCan4.js";
import { s as surahTranslation } from "./quran-B448pIRj.js";
//#region src/ui/translationPicker.ts
/** The list; `pick` is called once the translation's file has loaded (it is then offline too). */
function translationList(current, pick) {
	const box = h("div", { class: "tr-list" });
	const fill = () => box.replaceChildren(...translationGroups().map((g) => h("section", { class: "tr-group" }, h("h3", { class: "tr-lang" }, g.name), ...g.items.map((x) => item(x)))));
	const item = (x) => {
		const on = x.id === current();
		return h("button", {
			class: `menu-item tr-item${on ? " on" : ""}`,
			"aria-pressed": String(on),
			onclick: async () => {
				if (x.id === current()) return;
				const b = box.querySelector(`[data-id="${x.id}"]`);
				b?.classList.add("busy");
				try {
					await surahTranslation(1, x.id);
					pick(x.id);
					fill();
				} catch {
					toast(t("tr.failed"));
					b?.classList.remove("busy");
				}
			},
			"data-id": x.id
		}, h("span", {
			class: "tr-name",
			dir: "auto"
		}, x.translator), x.id !== "en.sahih" && !on ? h("span", { class: "muted small" }, t("tr.size", { mb: (x.bytes / 1048576 / 3).toFixed(1) })) : null, h("span", {
			class: "tr-tick",
			"aria-hidden": "true"
		}, on ? "✓" : ""));
	};
	fill();
	return box;
}
//#endregion
export { translationList as t };
