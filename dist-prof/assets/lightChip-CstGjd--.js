const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./garden-CLFGDlSj.js","./garden-gyDagufg.js","./preload-helper-pLTTlFDv.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./reveal-CMGvFBHR.js","./reveal-DWLB120N.js","./shop-D8kuXJFF.js","./backCloses-CHHxEp2z.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./rankDay-DEGU64ki.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./shop-RfHrp5M9.js","./badges-1NrKG80W.js","./front-BN6Y0dwF.js","./ranks-BuLb7hfF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./rankAvatars-CpXZPCtb.js","./effects-Cnm1uFcm.js","./coverPage-DLRFVHm9.js","./news-CXknTKyw.js","./svgPicture-BhCCttkh.js","./shop-B7JwQ5LI.js","./lampWall-CpJ8bO2t.js","./appIcons-Dw8yZrkm.js","./theme-k6MlSVrf.js","./badges-z1i7X8Bw.js","./xp-BAT43tP9.js","./weekGift-qhbVHZz1.js","./room-Cowg4oez.js","./roomHQ-aNJMU2Yd.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./roomShop-7D5roOev.js","./shop-4i11ii2f.css","./dom-3Ypec3D-.js","./front-_7ZbKgGH.js"])))=>i.map(i=>d[i]);
import { _ as t, f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { i as listenWhile, n as h } from "./dom-DKhyu8gd.js";
import { U as stats } from "./journey-DH50JNp1.js";
/* empty css                   */
//#region src/ui/lightChip.ts
var wallet = null;
var loadWallet = () => __vitePreload(() => import("./garden-CLFGDlSj.js").then((g) => {
	wallet = g.wallet;
}), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url);
/** Tapping it opens the shop (owner request 2026-11-12), unless the screen gives its own action. */
var openShop = () => void __vitePreload(() => import("./reveal-CMGvFBHR.js").then((r) => {
	if (r.revealed("shop")) __vitePreload(() => import("./shop-D8kuXJFF.js").then((m) => m.openShop()), __vite__mapDeps([13,14,7,2,15,16,9,10,4,17,1,3,5,6,8,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56]), import.meta.url);
	else Promise.all([__vitePreload(() => import("./dom-3Ypec3D-.js"), __vite__mapDeps([57,15,7,2]), import.meta.url), __vitePreload(() => import("./front-_7ZbKgGH.js"), __vite__mapDeps([58,26,7,2]), import.meta.url)]).then(([d, f]) => d.toast(f.fe("rv.soon")));
}), __vite__mapDeps([11,12,3,2,4,5,6,7,8,9,10]), import.meta.url);
function lightChip(onclick = openShop) {
	const n = h("b", {});
	let nf = null;
	const fmt = { format: (x) => (nf ??= new Intl.NumberFormat(locale())).format(x) };
	const el = h("button", {
		class: "lt-chip",
		onclick,
		type: "button"
	}, star(), n);
	let shown = -1;
	let raf = 0;
	const paint = () => {
		const all = wallet ? wallet() : stats("all").light;
		el.classList.toggle("lt-empty", all === 0 && stats("all").light === 0);
		if (shown >= 0 && all > shown && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const from = shown, t0 = performance.now() + 450;
			cancelAnimationFrame(raf);
			const tick = (now) => {
				const p = Math.min(1, Math.max(0, (now - t0) / 700));
				n.textContent = fmt.format(Math.round(from + (all - from) * (1 - (1 - p) ** 3)));
				if (p < 1) raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		} else n.textContent = fmt.format(all);
		shown = all;
		el.setAttribute("aria-label", t("lt.chip", { n: all }));
		el.title = t("lt.chip", { n: all });
	};
	if (wallet) paint();
	else {
		n.textContent = "";
		loadWallet().then(() => {
			shown = -1;
			paint();
		});
	}
	const on = () => {
		if (el.isConnected) {
			paint();
			return;
		}
		window.removeEventListener("journey-changed", on);
		window.removeEventListener("garden-changed", on);
	};
	listenWhile(el, window, "journey-changed", on);
	listenWhile(el, window, "garden-changed", on);
	return el;
}
/** The Light star: four soft points with a bright core, in the theme colours. */
function star() {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 24 24");
	s.setAttribute("class", "lt-chip-ic");
	s.setAttribute("aria-hidden", "true");
	s.innerHTML = "<path class=\"lt-star\" d=\"M12 1.5c.9 5 2.6 7.6 9.5 10.5-6.9 2.9-8.6 5.5-9.5 10.5-.9-5-2.6-7.6-9.5-10.5C9.4 9.1 11.1 6.5 12 1.5z\"/><circle class=\"lt-star-core\" cx=\"12\" cy=\"12\" r=\"2.6\"/>";
	return s;
}
//#endregion
export { star as n, lightChip as t };
