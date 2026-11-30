const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./sfx-DY6WIuX1.js","./sfx-Feq6cbZ7.js","./shop-D8kuXJFF.js","./backCloses-CHHxEp2z.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./shop-RfHrp5M9.js","./badges-1NrKG80W.js","./front-BN6Y0dwF.js","./ranks-BuLb7hfF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./rankAvatars-CpXZPCtb.js","./effects-Cnm1uFcm.js","./coverPage-DLRFVHm9.js","./news-CXknTKyw.js","./lightChip-CstGjd--.js","./lightChip-BAcUgTUI.css","./svgPicture-BhCCttkh.js","./shop-B7JwQ5LI.js","./lampWall-CpJ8bO2t.js","./appIcons-Dw8yZrkm.js","./theme-k6MlSVrf.js","./badges-z1i7X8Bw.js","./xp-BAT43tP9.js","./weekGift-qhbVHZz1.js","./room-Cowg4oez.js","./roomHQ-aNJMU2Yd.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./roomShop-7D5roOev.js","./shop-4i11ii2f.css"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { $ as wallet } from "./garden-gyDagufg.js";
import { n as giftLight, t as GIFT_LIGHT } from "./lightGifts-MySt_jeg.js";
import { t as nwt } from "./news-CXknTKyw.js";
import { n as star } from "./lightChip-CstGjd--.js";
/* empty css              */
import { t as sht } from "./shop-B7JwQ5LI.js";
//#region src/ui/giftSend.ts
/** "Send this gift to Bilal?" (owner request 2026-11-23): asked before any Light leaves; true on Yes, send. */
function confirmGift(name, what) {
	return new Promise((done) => {
		let ok = false;
		const d = h("dialog", {
			class: "sheet gs-confirm",
			"aria-label": nwt("nw.giftQ", { name })
		}, h("span", {
			class: "gs-confirm-art",
			"aria-hidden": "true"
		}, icon("gift", 40)), h("h2", {}, nwt("nw.giftQ", { name })), h("p", { class: "gs-confirm-what" }, what), h("p", { class: "muted small" }, nwt("nw.giftNote")), h("div", { class: "gs-confirm-acts" }, h("button", {
			class: "chip",
			type: "button",
			onclick: () => d.close()
		}, nwt("nw.cancel")), h("button", {
			class: "primary brand-btn",
			type: "button",
			onclick: () => {
				ok = true;
				haptic(12);
				d.close();
			}
		}, nwt("nw.giftYes"))));
		d.addEventListener("close", () => {
			d.remove();
			done(ok);
		});
		d.addEventListener("click", (e) => {
			if (e.target === d) d.close();
		});
		document.body.append(d);
		d.showModal();
	});
}
function openGiftSheet(pid, name) {
	const d = h("dialog", { class: "sheet bottom gs-sheet" });
	const paint = () => {
		const left = wallet();
		d.replaceChildren(h("div", { class: "sheet-head" }, h("h2", {}, sht("sh.giftTo", { name })), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => d.close()
		}, "✕")), h("p", { class: "muted small" }, sht("sh.giftSub"), " · ", star(), ` ${left}`), h("div", { class: "gs-light" }, ...GIFT_LIGHT.map((n) => h("button", {
			class: `gs-amt${left < n ? " short" : ""}`,
			disabled: left < n,
			onclick: async (e) => {
				const b = e.currentTarget;
				if (!await confirmGift(name, h("span", { class: "gs-confirm-amt" }, star(), ` ${n}`))) return;
				b.disabled = true;
				try {
					const now = await giftLight(pid, n);
					haptic(20);
					__vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => {
						m.sfx.pop(0, true);
						m.sfx.shimmer();
					}), __vite__mapDeps([0,1]), import.meta.url);
					toast(sht(now ? "sh.giftSent" : "sh.giftQueued", { name }));
					d.close();
				} catch (err) {
					toast(err.message === "need" ? sht("sh.need", { n: n - wallet() }) : err.message);
					b.disabled = false;
				}
			}
		}, h("span", {
			class: "gs-gift",
			"aria-hidden": "true"
		}, icon("gift", 22)), h("b", {}, star(), ` ${n}`)))), h("button", {
			class: "chip gs-piece",
			onclick: () => {
				d.close();
				__vitePreload(() => import("./shop-D8kuXJFF.js").then((m) => m.openShop({ giftTo: {
					pid,
					name
				} })), __vite__mapDeps([2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,1,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56]), import.meta.url);
			}
		}, icon("bag", 18), sht("sh.giftPiece")), h("p", { class: "muted small" }, sht("sh.giftNote")));
	};
	paint();
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
}
//#endregion
export { confirmGift, openGiftSheet };
