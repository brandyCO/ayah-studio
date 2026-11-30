const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ranks-DN_udw2X.js","./ranks-LCPRA48y.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./auth-DVcxtb_2.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js","./powerUp-z-LXDI6R.js","./powerUp-essM6lrM.js","./dom-DKhyu8gd.js","./theme-k6MlSVrf.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flame-KPLhSS4M.js","./offscreen-DBRBPcqs.js","./flatFireCore-GQkK2sUz.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./flatFire-CCAeMgeO.js","./powerUp-5gZnb7AR.css","./cel-DOWREmse.css"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { u as toast } from "./dom-DKhyu8gd.js";
import { o as lookBand, r as levelOf } from "./xp-BAT43tP9.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
import { t as mt } from "./moments-C6Di4vpj.js";
//#region src/ui/levelUp.ts
var SEEN = "rankLevelSeen";
var busy = false;
async function maybeLevelUp(xp) {
	const level = levelOf(xp);
	let seen = 0;
	try {
		seen = Number(localStorage.getItem(SEEN)) || 0;
		localStorage.setItem(SEEN, String(Math.max(seen, level)));
	} catch {
		return;
	}
	if (!seen || level <= seen || busy) return;
	if (level >= 2) __vitePreload(() => import("./ranks-DN_udw2X.js").then((m) => m.sendFeats(["level", level])), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url).catch(() => {});
	const band = lookBand(level);
	const sub = band > lookBand(seen) ? mt(`lv.b${band}`) : mt("lv.sub");
	if (!myFigureCode() || document.querySelector(".cel")) {
		toast(`${mt("lv.up")} · ${level}`);
		return;
	}
	busy = true;
	try {
		await (await __vitePreload(async () => {
			const { powerUp } = await import("./powerUp-z-LXDI6R.js");
			return { powerUp };
		}, __vite__mapDeps([15,16,2,3,17,18,6,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33]), import.meta.url)).powerUp(level, { custom: {
			kicker: mt("lv.up"),
			label: mt("lv.word"),
			sub,
			aura: 1 + Math.min(4, band)
		} });
	} finally {
		busy = false;
	}
}
//#endregion
export { maybeLevelUp };
