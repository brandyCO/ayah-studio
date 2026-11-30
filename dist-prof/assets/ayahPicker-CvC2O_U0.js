import { _ as t, g as surahName } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import "./limits-Cbdo3l4-.js";
import { t as goMushaf } from "./tabs-C8ZWIKu0.js";
/* empty css                */
//#region src/ui/ayahPicker.ts
/** `keepLook`: opened from the studio, the new reel keeps the current look and footage. */
async function openAyahPicker(start = 1, keepLook = false, a0 = 1, b0 = a0) {
	const meta = await loadMeta();
	let s = start;
	const surah = h("select", {
		class: "search",
		"aria-label": t("ap.surah")
	}, ...meta.map((m) => h("option", {
		value: String(m.n),
		selected: m.n === s
	}, `${m.n}. ${surahName(m)}`)));
	const num = (label) => h("input", {
		class: "search ap-num",
		type: "number",
		min: "1",
		inputmode: "numeric",
		"aria-label": label
	});
	const from = num(t("ap.from"));
	const to = num(t("ap.to"));
	const note = h("p", { class: "muted small ap-note" });
	const go = h("button", {
		class: "primary brand-btn ap-go",
		type: "submit"
	});
	const fix = (which) => {
		const n = meta[s - 1].ayahs;
		let a = Math.min(n, Math.max(1, Math.round(Number(from.value) || 1)));
		let b = Math.min(n, Math.max(1, Math.round(Number(to.value) || a)));
		if (which === "from" && b < a) b = a;
		if (which === "to" && b < a) a = b;
		if (b - a + 1 > 10) {
			if (which === "to") a = b - 10 + 1;
			else b = a + 10 - 1;
		}
		from.max = to.max = String(n);
		from.value = String(a);
		to.value = String(b);
		note.textContent = t("ap.note", {
			n: 10,
			of: n
		});
		go.textContent = t("ap.go", { n: b - a + 1 });
	};
	surah.onchange = () => {
		s = Number(surah.value);
		from.value = "1";
		to.value = "1";
		fix();
	};
	from.onchange = () => fix("from");
	to.onchange = () => fix("to");
	from.value = String(a0);
	to.value = String(b0);
	fix();
	const d = h("dialog", { class: "sheet bottom ap-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, t("create.pick")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("form", {
		class: "ap-form",
		onsubmit: (e) => {
			e.preventDefault();
			fix();
			haptic(10);
			d.close();
			if (keepLook) try {
				sessionStorage.setItem("reelKeepLook", "1");
			} catch {}
			location.hash = `#/reel/${s}/${from.value}-${to.value}`;
		}
	}, h("label", { class: "ap-row" }, h("span", { class: "muted small" }, t("ap.surah")), surah), h("div", { class: "ap-pair" }, h("label", { class: "ap-row" }, h("span", { class: "muted small" }, t("ap.from")), from), h("label", { class: "ap-row" }, h("span", { class: "muted small" }, t("ap.to")), to)), note, go), h("button", {
		class: "chip ap-mushaf",
		type: "button",
		onclick: () => {
			d.close();
			goMushaf("pick");
		}
	}, t("ap.inMushaf")));
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
}
//#endregion
export { openAyahPicker };
