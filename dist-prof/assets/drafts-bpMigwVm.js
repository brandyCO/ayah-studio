const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ayahPicker-CvC2O_U0.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./limits-Cbdo3l4-.js","./tabs-C8ZWIKu0.js","./icons-YSrudWjy.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./picker-CsxWZAyG.css"])))=>i.map(i=>d[i]);
import { _ as t, f as locale, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as listDrafts, r as draftHash, t as deleteDraft } from "./drafts-BJH7ZU4O.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { i as todaysAyah } from "./daily-GYgda20i.js";
import { a as tabBar } from "./tabs-C8ZWIKu0.js";
import { c as reciterById } from "./reciters-CcksF1jw.js";
/* empty css                 */
//#region src/ui/drafts.ts
function ago(at) {
	const s = (Date.now() - at) / 1e3;
	if (s < 60) return t("dr.justNow");
	if (s < 3600) return t("dr.minAgo", { n: Math.floor(s / 60) });
	if (s < 86400) return t("dr.hAgo", { n: Math.floor(s / 3600) });
	if (s < 604800) return t("dr.dAgo", { n: Math.floor(s / 86400) });
	return new Date(at).toLocaleDateString(locale());
}
async function showDrafts(root) {
	const [meta, drafts] = await Promise.all([loadMeta(), listDrafts().catch(() => [])]);
	const urls = [];
	const grid = h("div", { class: "draft-grid" });
	const card = (d) => {
		const s = meta[d.project.surah - 1];
		const thumb = d.thumb ? URL.createObjectURL(d.thumb) : "";
		if (thumb) urls.push(thumb);
		const el = h("div", { class: "draft" }, h("a", {
			class: "draft-open",
			href: draftHash(d.project, d.id)
		}, h("span", {
			class: "draft-thumb",
			style: thumb ? `background-image:url("${thumb}")` : ""
		}), h("strong", {}, s ? uiRef(s, d.project.from, d.project.to) : `${d.project.surah}:${d.project.from}`, d.project.series ? h("span", { class: "muted small" }, ` · ${t("ed.series-part", {
			k: d.project.series.part,
			n: d.project.series.of
		})}`) : null), h("span", { class: "muted small" }, `${reciterById(d.project.reciterId).short} · ${ago(d.updated)}`)), h("button", {
			class: "bg-del draft-del",
			"aria-label": t("dr.delete"),
			title: t("dr.delete"),
			onclick: async () => {
				if (!confirm(t("dr.confirmDelete"))) return;
				await deleteDraft(d.id).catch((e) => toast(t("dr.deleteFailed", { msg: e instanceof Error ? e.message : String(e) })));
				el.remove();
				if (!grid.childElementCount) grid.replaceWith(empty());
			}
		}, "✕"));
		return el;
	};
	const empty = () => h("div", { class: "empty empty-glow dr-empty" }, h("p", { class: "muted" }, t("dr.empty")), h("button", {
		class: "primary brand-btn",
		onclick: () => void todaysAyah().then((d) => {
			location.hash = d ? `#/reel/${d.s}/${d.from}-${d.to}` : "#/";
		})
	}, icon("sparkle", 18), t("dr.make")), h("button", {
		class: "chip",
		onclick: () => void __vitePreload(() => import("./ayahPicker-CvC2O_U0.js").then((m) => m.openAyahPicker()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]), import.meta.url)
	}, t("dr.choose")));
	grid.append(...drafts.map(card));
	root.append(h("header", { class: "topbar" }, h("a", {
		class: "icon-btn back-btn",
		href: "#/",
		"aria-label": t("mushaf.allSurahs")
	}, icon("back", 22)), h("div", { class: "brand" }, h("h1", {}, t("list.drafts")), h("p", { class: "muted" }, t("dr.sub")))), drafts.length ? grid : empty(), tabBar("create"));
	return () => urls.forEach((u) => URL.revokeObjectURL(u));
}
//#endregion
export { showDrafts };
