const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./onboard-BCxC_6rE.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./prefs-Dousdwez.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./figure-DfeiMjwb.js","./reveal-DWLB120N.js","./front-BN6Y0dwF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flame-KPLhSS4M.js","./theme-k6MlSVrf.js","./offscreen-DBRBPcqs.js","./flatFireCore-GQkK2sUz.js","./coverPage-DLRFVHm9.js","./goalName-Bwbr9vSu.js","./firstSteps-DfFyJCQY.js","./weekGifts-Cvy2UaSG.js","./sync-Xh4JtjJP.js","./ranks-BuLb7hfF.js","./flat-G2nwEkfk.js","./chest-BTJAliGK.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./flare-CURCBox0.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./wardrobeCard-DqWnvUZs.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./garden-gyDagufg.js","./season-CBBvTCD8.js","./weekGift-qhbVHZz1.js","./roomShop-7D5roOev.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./news-CXknTKyw.js","./room-Cowg4oez.js","./badges-z1i7X8Bw.js","./badge-vC6k9b-a.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./weekGifts-dtSHHaFX.css","./onboard-m2DiAUYr.css"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { i as markTourSeen } from "./prefs-Dousdwez.js";
//#region src/ui/tour.ts
var svg = (body) => {
	const el = h("div", {
		class: "tour-art",
		"aria-hidden": "true"
	});
	el.innerHTML = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
	return el;
};
var ART = [
	"<path d=\"M60 34c-10-7-26-9-40-6v58c14-3 30-1 40 6 10-7 26-9 40-6V28c-14-3-30-1-40 6z\"/><path d=\"M60 34v58\"/><path d=\"M30 44h18M30 54h18M30 64h14M72 44h18M72 54h18M76 64h14\" opacity=\".55\"/>",
	"<rect x=\"38\" y=\"16\" width=\"44\" height=\"88\" rx=\"8\"/><path d=\"M52 76v-6M58 80v-14M64 78v-10M70 74v-2\" /><path d=\"M50 44h20M54 52h12\" opacity=\".55\"/>",
	"<circle cx=\"60\" cy=\"42\" r=\"14\"/><circle cx=\"38\" cy=\"78\" r=\"14\"/><circle cx=\"82\" cy=\"78\" r=\"14\"/><path d=\"M52 54l-7 12M68 54l7 12M52 78h16\" opacity=\".55\"/>"
];
/** Shows the tour; `done` runs when it closes (Skip or Start). */
function showTour(done) {
	const steps = [
		{
			title: t("tour.read"),
			text: t("tour.readText")
		},
		{
			title: t("tour.reel"),
			text: t("tour.reelText")
		},
		{
			title: t("tour.together"),
			text: t("tour.togetherText")
		}
	];
	let i = 0;
	const card = h("div", {
		class: "tour-card",
		role: "group"
	});
	const dots = h("div", {
		class: "tour-dots",
		"aria-hidden": "true"
	});
	const overlay = h("div", {
		class: "tour",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("tour.label")
	}, card);
	const close = () => {
		markTourSeen();
		overlay.classList.add("out");
		window.setTimeout(() => overlay.remove(), 400);
		document.removeEventListener("keydown", onKey);
		window.removeEventListener("hashchange", onRoute);
		done?.();
		__vitePreload(() => import("./onboard-BCxC_6rE.js").then((m) => setTimeout(m.openOnboarding, 450)), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58]), import.meta.url);
	};
	const view = (h) => h.replace(/^#\/?/, "").split("/")[0];
	const from = view(location.hash);
	const onRoute = () => {
		if (view(location.hash) !== from) close();
	};
	const go = (k) => {
		i = Math.max(0, Math.min(steps.length - 1, k));
		draw();
	};
	const onKey = (e) => {
		if (e.key === "Escape") close();
		else if (e.key === "ArrowRight") go(document.documentElement.dir === "rtl" ? i - 1 : i + 1);
		else if (e.key === "ArrowLeft") go(document.documentElement.dir === "rtl" ? i + 1 : i - 1);
	};
	function draw() {
		const last = i === steps.length - 1;
		dots.replaceChildren(...steps.map((_, k) => h("span", { class: k === i ? "on" : "" })));
		card.replaceChildren(h("div", { class: "tour-step" }, svg(ART[i]), h("h2", {}, steps[i].title), h("p", {}, steps[i].text)), dots, h("div", { class: "tour-buttons" }, last ? null : h("button", {
			class: "chip",
			onclick: close
		}, t("tour.skip")), i > 0 ? h("button", {
			class: "chip",
			onclick: () => go(i - 1)
		}, t("common.back")) : null, last ? h("button", {
			class: "primary brand-btn",
			onclick: close
		}, t("tour.start")) : h("button", {
			class: "primary",
			onclick: () => go(i + 1)
		}, t("tour.next"))));
		card.querySelector(".tour-buttons .primary")?.focus();
	}
	let x0 = null;
	overlay.addEventListener("pointerdown", (e) => {
		x0 = e.clientX;
	});
	overlay.addEventListener("pointerup", (e) => {
		if (x0 === null) return;
		const dx = e.clientX - x0;
		x0 = null;
		if (Math.abs(dx) < 50) return;
		const forward = document.documentElement.dir === "rtl" ? dx > 0 : dx < 0;
		go(forward ? i + 1 : i - 1);
	});
	document.addEventListener("keydown", onKey);
	window.addEventListener("hashchange", onRoute);
	document.body.append(overlay);
	draw();
}
//#endregion
export { showTour };
