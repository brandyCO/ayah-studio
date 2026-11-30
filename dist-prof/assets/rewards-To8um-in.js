const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./badges-BUPqeZY6.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./preload-helper-pLTTlFDv.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./notifs-ERMLcvdF.js","./notifs-B88q7nrc.js","./rankDay-DEGU64ki.js","./claims-D9n5EOuS.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./season-CBBvTCD8.js","./ramadan-CWNyozOs.js","./wardrobe-s-Wc8i5V.js","./garden-gyDagufg.js","./figure-DfeiMjwb.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js","./duas-DV96Uq99.js","./duas-CpfHGyv3.js","./dawn-DgiuTVEF.js","./dom-DKhyu8gd.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./adhkar-BOP7zSGM.js","./dawn-CCUr4xSK.css","./sync-BC8vo4Et.js","./sync-Xh4JtjJP.js","./comeback-BTV6rOgp.js","./front-BN6Y0dwF.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./comeback--S41YMuH.css","./weekGifts-CcRyAL-W.js","./weekGifts-Cvy2UaSG.js","./icons-YSrudWjy.js","./reveal-DWLB120N.js","./ranks-BuLb7hfF.js","./flat-G2nwEkfk.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./flare-CURCBox0.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./wardrobeCard-DqWnvUZs.js","./weekGift-qhbVHZz1.js","./roomShop-7D5roOev.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./news-CXknTKyw.js","./room-Cowg4oez.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./weekGifts-dtSHHaFX.css","./prayerAlerts-BXcBwjh6.js","./prayerAlerts-CauQQZJq.js","./prayer-BW3a7PGE.js","./location-BG8lF0Hi.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { G as todayRec, k as lightFlame } from "./journey-DH50JNp1.js";
import { v as anyGoalMet, y as checkGoals } from "./goals-BgaaXTVt.js";
import { n as pendingRewards } from "./claims-D9n5EOuS.js";
import { r as checkNudges } from "./nudges-BRtpNivO.js";
//#region src/ui/rewards.ts
/** Puts the dot on every Me tab while a reward waits. */
function paintRewardDots() {
	const on = pendingRewards().length > 0;
	document.querySelectorAll(".tab-btn.goals").forEach((b) => b.classList.toggle("has-dot", on));
}
var busy = false;
function check() {
	if (busy) return;
	busy = true;
	try {
		const d = todayRec();
		if (d.o && !d.f && anyGoalMet()) lightFlame();
		checkGoals();
		__vitePreload(() => import("./badges-BUPqeZY6.js").then((m) => {
			if (m.checkBadges().length) paintRewardDots();
		}), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url);
		paintRewardDots();
		checkNudges();
	} finally {
		busy = false;
	}
}
var queued = false;
var soon = () => {
	if (queued) return;
	queued = true;
	if (document.hidden) setTimeout(() => {
		queued = false;
		check();
	}, 50);
	else requestAnimationFrame(() => {
		queued = false;
		check();
	});
};
function watchRewards() {
	__vitePreload(() => import("./notifs-ERMLcvdF.js").then((m) => m.watchNotifs()), __vite__mapDeps([11,9,10,4,12,3,2,5,6,7,8,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
	window.addEventListener("journey-changed", soon);
	window.addEventListener("readlog-changed", soon);
	for (const e of [
		"garden-changed",
		"pages-changed",
		"rank-cache"
	]) window.addEventListener(e, soon);
	check();
	const dawn = () => void __vitePreload(() => import("./duas-DV96Uq99.js").then((m) => {
		if (m.dawnDue()) __vitePreload(() => import("./dawn-DgiuTVEF.js").then((d) => d.showDawn()), __vite__mapDeps([26,7,3,27,25,28,29,30,31,32]), import.meta.url);
	}), __vite__mapDeps([24,25,3]), import.meta.url);
	setTimeout(dawn, 1800);
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) setTimeout(dawn, 900);
	});
	const comeback = () => void __vitePreload(() => import("./sync-BC8vo4Et.js").then(async (sy) => {
		if (sy.firstSyncPending() || sy.syncStatus().state !== "off" && !sy.syncStatus().at) return;
		const m = await __vitePreload(() => import("./comeback-BTV6rOgp.js"), __vite__mapDeps([35,3,27,7,2,4,5,6,8,9,10,36,28,29,30,37,21,38,39,40]), import.meta.url);
		if (m.comebackDue()) m.showComeback();
	}), __vite__mapDeps([33,34,3,5,2,4,6,7,8,9,10]), import.meta.url);
	setTimeout(comeback, 2600);
	__vitePreload(() => import("./sync-BC8vo4Et.js").then((sy) => sy.onSyncStatus((st) => {
		if (st.state === "ok") setTimeout(comeback, 600);
	})), __vite__mapDeps([33,34,3,5,2,4,6,7,8,9,10]), import.meta.url);
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) setTimeout(comeback, 1400);
	});
	const gifts = () => void __vitePreload(() => import("./weekGifts-CcRyAL-W.js").then((m) => m.maybeWeekGifts()), __vite__mapDeps([41,42,34,3,5,2,4,6,7,8,9,10,27,43,44,36,45,28,29,37,21,30,38,39,46,47,48,49,50,51,52,53,54,55,19,18,20,17,56,57,58,13,59,60,61,1,62,63,64,65,66]), import.meta.url);
	setTimeout(gifts, 2200);
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) setTimeout(gifts, 1600);
	});
	try {
		if (/"(duas|salah)":true/.test(localStorage.getItem("prayerAlerts") ?? "")) __vitePreload(() => import("./prayerAlerts-BXcBwjh6.js").then((m) => m.watchDuaBanners()), __vite__mapDeps([67,68,7,3,6,8,4,9,10,69,70,31]), import.meta.url);
	} catch {}
}
//#endregion
export { watchRewards };
