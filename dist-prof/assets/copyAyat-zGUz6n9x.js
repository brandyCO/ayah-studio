import { _ as t, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { o as surahText, r as reference, s as surahTranslation } from "./quran-B448pIRj.js";
import { f as addShare } from "./journey-DH50JNp1.js";
//#region src/ui/copyAyat.ts
var PREF = "copyWith";
var lastKind = () => {
	try {
		const v = localStorage.getItem(PREF);
		return v === "ar+tr" || v === "tr" ? v : "ar";
	} catch {
		return "ar";
	}
};
/** The text for ayat lo..hi of a surah. */
async function ayatText(meta, lo, hi, kind) {
	const id = currentTranslation();
	const [ar, tr] = await Promise.all([kind === "tr" ? null : surahText(meta.n), kind === "ar" ? null : surahTranslation(meta.n, id)]);
	const many = hi > lo;
	const parts = [];
	for (let a = lo; a <= hi; a++) {
		const lines = [];
		if (ar) lines.push(ar[a - 1]);
		if (tr) lines.push(many ? `(${a}) ${tr[a - 1]}` : tr[a - 1]);
		parts.push(lines.join("\n"));
	}
	return `${parts.join(kind === "ar" ? "\n" : "\n\n")}\n\n— ${`${meta.ar} · ${reference(meta, lo, hi)}`}${tr ? `\n${translationInfo(id).translator}` : ""}`;
}
/** Clipboard with a fallback for WebViews without the async clipboard. */
async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		const ta = h("textarea", {
			readonly: "",
			style: "position:fixed;top:0;left:0;opacity:0;pointer-events:none"
		});
		ta.value = text;
		document.body.append(ta);
		ta.select();
		let ok = false;
		try {
			ok = document.execCommand("copy");
		} catch {}
		ta.remove();
		return ok;
	}
}
/** The sheet: three ways to copy, the last one used marked. */
function openCopy(meta, lo, hi) {
	const last = lastKind();
	const translator = translationInfo(currentTranslation()).translator;
	const close = () => d.close();
	const option = (kind, title, sub) => h("button", {
		class: `menu-item create-item${kind === last ? " on" : ""}`,
		"data-kind": kind,
		onclick: async () => {
			haptic();
			try {
				localStorage.setItem(PREF, kind);
			} catch {}
			let ok = false;
			try {
				ok = await copyText(await ayatText(meta, lo, hi, kind));
			} catch {}
			toast(t(ok ? "copy.done" : "copy.failed"));
			if (ok) {
				addShare();
				close();
			}
		}
	}, h("span", { class: "create-txt" }, h("b", {}, title), h("span", { class: "muted small" }, sub)), kind === last ? icon("check", 20) : null);
	const d = h("dialog", { class: "sheet bottom copy-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, t("copy.title", { ref: uiRef(meta, lo, hi) })), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, "✕")), h("div", { class: "menu" }, option("ar", t("copy.ar"), t("copy.arSub")), option("ar+tr", t("copy.arTr"), translator), option("tr", t("copy.tr"), translator)));
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
}
//#endregion
export { openCopy };
