const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./giftOpen-C7gau_QJ.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./flare-CURCBox0.js","./news-CXknTKyw.js","./giftArt-B79yvu0c.js","./giftOpen-CRQPZzEz.css","./prayerAlerts-BXcBwjh6.js","./prayerAlerts-CauQQZJq.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./prayer-BW3a7PGE.js","./location-BG8lF0Hi.js","./adhkar-BOP7zSGM.js","./adhkar-vP9ak4ai.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./adhkar-B2NQLVw5.js","./goals-BgaaXTVt.js","./rankDay-DEGU64ki.js","./duas-CpfHGyv3.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./adhkar-DiNf7tK2.css","./esm-BL2EH6AX.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { i as isNative } from "./native-CXvNFce-.js";
//#region src/ui/notifTap.ts
/** Goes to `to`. */
function goTo(to) {
	if (to.store) try {
		sessionStorage.setItem(to.store[0], to.store[1]);
	} catch {}
	if (to.fid) try {
		sessionStorage.setItem("meFocusId", to.fid);
	} catch {}
	if (location.hash === to.hash) window.dispatchEvent(new HashChangeEvent("hashchange"));
	else location.hash = to.hash;
	if (to.run === "gifts") setTimeout(() => void __vitePreload(() => import("./giftOpen-C7gau_QJ.js").then((m) => m.openWaitingGifts()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url), 400);
}
function handleNotifTap(x) {
	if (!x) return;
	const hash = typeof x.hash === "string" && x.hash.startsWith("#/") ? x.hash : "";
	const store = typeof x.sk === "string" && typeof x.sv === "string" ? [x.sk, x.sv] : void 0;
	if (x.focus === "claim") try {
		sessionStorage.setItem("meFocus", "claim");
	} catch {}
	if (hash) goTo({
		hash,
		store,
		run: x.run === "gifts" ? "gifts" : void 0,
		fid: typeof x.fid === "string" ? x.fid : void 0
	});
	const du = typeof x.du === "string" ? x.du : typeof x.dus === "string" ? x.dus : "";
	if (du) {
		const kind = typeof x.du === "string" ? "adhan" : "salah";
		setTimeout(() => void Promise.all([__vitePreload(() => import("./prayerAlerts-BXcBwjh6.js"), __vite__mapDeps([11,12,3,1,13,14,15,16,17,18,19,20]), import.meta.url), __vitePreload(() => import("./adhkar-vP9ak4ai.js"), __vite__mapDeps([21,3,1,2,22,23,17,16,15,24,25,26,27,4,5,6,20,28,29,14,30,31,32,33]), import.meta.url)]).then(([pa, m]) => {
			if (pa.ALERT_PRAYERS.includes(du)) m.openDuas(kind, du);
		}), 1400);
	}
}
/** App start (Android / iPhone), before anything else listens. */
function watchNotifTaps() {
	if (!isNative()) return;
	__vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([34,1,14]), import.meta.url).then(({ LocalNotifications }) => LocalNotifications.addListener("localNotificationActionPerformed", (e) => handleNotifTap(e.notification.extra))).catch(() => {});
}
//#endregion
export { handleNotifTap as n, watchNotifTaps as r, goTo as t };
