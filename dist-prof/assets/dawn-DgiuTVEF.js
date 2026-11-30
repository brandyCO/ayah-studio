const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./adhkar-vP9ak4ai.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./journey-DH50JNp1.js","./config-CTbKjme1.js","./adhkar-B2NQLVw5.js","./goals-BgaaXTVt.js","./rankDay-DEGU64ki.js","./duas-CpfHGyv3.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./adhkar-BOP7zSGM.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./dist-5ubE-ycm.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./adhkar-DiNf7tK2.css"])))=>i.map(i=>d[i]);
import { l as lang } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { i as loadDuas, r as dawnDue } from "./duas-CpfHGyv3.js";
import { c as popIn, l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { t as akt } from "./adhkar-BOP7zSGM.js";
//#region src/ui/dawn.ts
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var set = (k, v) => {
	try {
		localStorage.setItem(k, v);
	} catch {}
};
async function showDawn() {
	const now = /* @__PURE__ */ new Date();
	if (!dawnDue(now)) return;
	if (/^#\/(reel|kids|rc|rb|t)(\/|$)/.test(location.hash) || document.querySelector("dialog[open], .cel")) return;
	let first;
	try {
		first = (await loadDuas()).wake[0];
	} catch {
		return;
	}
	set("dawnSeen", dayKey(now));
	const sun = h("div", {
		class: "dw-sun",
		"aria-hidden": "true"
	});
	const text = h("div", { class: "dw-text" }, h("p", { class: "dw-kicker" }, akt("dw.morning")), h("p", {
		class: "dw-ar",
		lang: "ar",
		dir: "rtl"
	}, first.ar), lang() === "ar" ? "" : h("p", { class: "dw-en" }, first.en), h("p", { class: "dw-ref" }, akt("ak.source", { ref: lang() === "ar" ? first.refAr : first.ref })), h("div", { class: "dw-actions" }, h("button", {
		class: "primary brand-btn",
		onclick: () => {
			haptic();
			dialog.close();
			__vitePreload(() => import("./adhkar-vP9ak4ai.js").then((m) => m.openDuas("wake")), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
		}
	}, akt("dw.say")), h("button", {
		class: "chip",
		onclick: () => dialog.close()
	}, akt("dw.later"))));
	const dialog = h("dialog", {
		class: "dawn",
		"aria-label": akt("dw.morning")
	}, h("div", {
		class: "dw-sky dw-night",
		"aria-hidden": "true"
	}), h("div", {
		class: "dw-sky dw-day",
		"aria-hidden": "true"
	}), h("div", {
		class: "dw-stars",
		"aria-hidden": "true"
	}), sun, h("div", {
		class: "dw-hills",
		"aria-hidden": "true"
	}), text);
	dialog.addEventListener("close", () => dialog.remove());
	window.addEventListener("hashchange", () => dialog.close(), { once: true });
	document.body.append(dialog);
	dialog.showModal();
	if (reduced()) {
		dialog.classList.add("up");
		return;
	}
	requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add("up")));
	setTimeout(() => {
		sfx.shimmer();
		popIn(text, {
			stiffness: 180,
			damping: 16
		});
		text.classList.add("in");
	}, 1600);
}
//#endregion
export { showDawn };
