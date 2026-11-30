const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ayahCards-CknLbmr3.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./quran-B448pIRj.js","./daily-GYgda20i.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./myAyah-BCOaVZ6u.js","./bookmarks-DzGder6D.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./journey-DH50JNp1.js","./daily-BS6rJpT2.js","./ayahCards-CzkZJlWd.css","./friends-CJPmHgq8.js","./tabs-C8ZWIKu0.js","./playerHub-CXBNGFz8.js","./badges-z1i7X8Bw.js","./xp-BAT43tP9.js","./friends-B2R3D3ha.js","./ranks-BuLb7hfF.js","./ranks-LCPRA48y.js","./rankDay-DEGU64ki.js","./fireDays-D506bqjm.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./badge-vC6k9b-a.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./theme-k6MlSVrf.js","./flatFireCore-GQkK2sUz.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./lampPill-B5CiAqZJ.js","./lampPill-pO19dKTp.css","./account-eEMAHJtF.js","./sync-Xh4JtjJP.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./reflections-D7XloZq0.js","./appleLogo-BQ3g8FxH.js","./coverPage-DLRFVHm9.js","./ranks-BmRJCvjt.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./shop-RfHrp5M9.js","./limited-DsSdRRjf.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./figureBuilder-CJDKfQKt.js","./news-CXknTKyw.js","./inbox-BUNBcd5V.js","./notifs-B88q7nrc.js","./claims-D9n5EOuS.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./notifs-UWCEVi_n.js","./lightChip-BAcUgTUI.css","./lightChip-CstGjd--.js","./wardrobeCard-DqWnvUZs.js","./rankMoment-Crb86dc-.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./fps-CSlqGfIj.js","./rankMoment-eNWRs91R.css","./cel-DOWREmse.css","./levelLook-B_GWwOBZ.js","./levelLook-BZFZ2FDk.css","./svgPicture-BhCCttkh.js","./powerUp-essM6lrM.js","./moments-C6Di4vpj.js","./flatFire-CCAeMgeO.js","./powerUp-5gZnb7AR.css","./richIcon-Cio4fg3v.js","./richIcon-Bh8-hSMm.css","./friends-CbM1PcAs.css","./news-BkjyOWTO.css","./ranks-DN_udw2X.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, o as skeletonRows, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { o as onAccount, t as account } from "./auth-DVcxtb_2.js";
import { a as tabBar } from "./tabs-C8ZWIKu0.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { n as openAccount } from "./account-eEMAHJtF.js";
import { t as nwt } from "./news-CXknTKyw.js";
import { t as inboxBell } from "./inbox-BUNBcd5V.js";
/* empty css              */
//#region src/ui/news.ts
async function showNews(root) {
	const body = h("div", { class: "nw-body" }, skeletonRows(5, true));
	const ayahSlot = h("div", { class: "nw-ayah" });
	__vitePreload(() => import("./ayahCards-CknLbmr3.js").then((m) => ayahSlot.replaceChildren(m.todayAyahCard())), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]), import.meta.url);
	const back = () => {
		haptic(6);
		if (history.length > 1) history.back();
		else location.hash = "#/ranks";
	};
	root.append(h("header", { class: "topbar nw-top" }, h("button", {
		class: "icon-btn back-btn",
		"aria-label": t("common.close"),
		onclick: back
	}, icon("back", 22)), h("div", { class: "brand" }, h("h1", {}, nwt("nw.title"))), inboxBell()), h("main", { class: "nw-page" }, h("div", {
		class: "nw-hero",
		"aria-hidden": "true"
	}, h("span", { class: "nw-hero-ic" }, icon("news", 30)), h("p", {}, nwt("nw.sub"))), ayahSlot, body), tabBar("ranks"));
	const [{ friendsTab }, rk] = await Promise.all([__vitePreload(() => import("./friends-CJPmHgq8.js"), __vite__mapDeps([20,1,2,3,4,7,5,6,15,11,16,9,10,17,21,8,22,23,14,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,13,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92]), import.meta.url), __vitePreload(() => import("./ranks-DN_udw2X.js"), __vite__mapDeps([93,27,1,2,16,9,10,11,15,17,6,28,14,29,24]), import.meta.url)]);
	let id = 0;
	const paint = async (fresh) => {
		const my = ++id;
		if (!account()) {
			body.replaceChildren(h("div", { class: "me-card nw-out" }, h("p", {}, nwt("nw.signIn")), h("button", {
				class: "primary brand-btn",
				onclick: () => openAccount()
			}, rt("rk.signIn"))));
			return;
		}
		try {
			const el = fresh ? await friendsTab(true, () => void paint(true)) : await rk.staleFirst(() => friendsTab(false, () => void paint(true), true));
			if (my === id) body.replaceChildren(el);
		} catch (e) {
			if (e instanceof rk.StaleMiss) return;
			if (my === id && !body.querySelector(".fr-tab")) body.replaceChildren(h("p", { class: "muted" }, e.message));
		}
	};
	await paint(false);
	paint(true);
	const again = () => void paint(true);
	addEventListener("news-refresh", again);
	let who = account()?.id ?? null;
	const off = onAccount((a) => {
		if ((a?.id ?? null) === who) return;
		who = a?.id ?? null;
		paint(true);
	});
	try {
		localStorage.setItem("newsSeen", String(Date.now()));
	} catch {}
	setTimeout(() => void __vitePreload(() => import("./friends-CJPmHgq8.js").then((m) => m.friendsShown()), __vite__mapDeps([20,1,2,3,4,7,5,6,15,11,16,9,10,17,21,8,22,23,14,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,13,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92]), import.meta.url), 600);
	return () => {
		removeEventListener("news-refresh", again);
		off();
	};
}
//#endregion
export { showNews };
