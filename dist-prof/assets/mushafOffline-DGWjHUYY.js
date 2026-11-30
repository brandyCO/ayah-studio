import { _ as t } from "./i18n-BgKUMknB.js";
import { i as listenWhile, n as h } from "./dom-DKhyu8gd.js";
import { t as Capacitor } from "./dist-5ubE-ycm.js";
import { a as mushafKept, n as countMushafKept, o as mushafProgress, t as allowMushafDownload } from "./mushafDownload-Plx_pvKv.js";
//#region src/ui/mushafOffline.ts
var ASKED = "mushafAsked";
/** On the mushaf, once (F25): never a sheet over a tap. After the reader has stayed on a few pages
*  this visit, a quiet card above the tab bar offers the download; it leaves by itself after 14 s. */
var pagesSeen = 0;
function offerMushafDownload() {
	if (Capacitor.isNativePlatform() || mushafKept() || mushafProgress().allowed) return;
	try {
		if (localStorage.getItem(ASKED)) return;
	} catch {
		return;
	}
	if (++pagesSeen < 4 || document.querySelector("dialog[open], .mo-card") || !document.querySelector(".mushaf-view")) return;
	try {
		localStorage.setItem(ASKED, "1");
	} catch {}
	let gone = 0;
	const close = () => {
		clearTimeout(gone);
		card.classList.remove("show");
		setTimeout(() => card.remove(), 320);
	};
	const card = h("div", {
		class: "mo-card",
		role: "status"
	}, h("div", { class: "mo-text" }, h("b", {}, t("mo.title")), h("span", { class: "muted small" }, t("mo.short", { size: 95 }))), h("button", {
		class: "chip primary brand-btn",
		onclick: () => {
			allowMushafDownload();
			close();
		}
	}, t("mo.get")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, "✕"));
	document.body.append(card);
	requestAnimationFrame(() => card.classList.add("show"));
	gone = window.setTimeout(close, 14e3);
	window.addEventListener("hashchange", close, { once: true });
}
/** Me → Settings → Reading: the whole mushaf on this device, with a live progress bar. */
function mushafOfflineRow() {
	if (Capacitor.isNativePlatform()) return false;
	const box = h("div", { class: "mushaf-offline" });
	const paint = () => {
		if (!box.isConnected && box.childNodes.length) {
			window.removeEventListener("mushaf-download", paint);
			return;
		}
		const p = mushafProgress();
		const bar = p.kept > 0 && !p.done ? h("div", { class: "progress-row" }, h("progress", {
			max: p.total,
			value: p.kept
		}), h("span", { class: "muted small" }, `${p.kept} / ${p.total}`)) : false;
		box.replaceChildren(h("b", { class: "set-label" }, t("mo.title")), h("p", { class: "muted small" }, p.done ? t("mo.done") : p.allowed ? t(p.running ? "mo.running" : "mo.waiting") : t("mo.help", { size: 95 })), ...bar ? [bar] : [], ...!p.done && !p.allowed ? [h("button", {
			class: "chip",
			onclick: () => allowMushafDownload()
		}, t("mo.download", { size: 95 }))] : []);
	};
	paint();
	listenWhile(box, window, "mushaf-download", paint);
	countMushafKept();
	return box;
}
//#endregion
export { offerMushafDownload as n, mushafOfflineRow as t };
