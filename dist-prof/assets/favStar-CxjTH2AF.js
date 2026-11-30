const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./favourite-C22q7bX2.js","./favourite-BUZMvM1R.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./reciters-CcksF1jw.js","./reciterDownload-DJDqNRIz.js","./mushafDownload-Plx_pvKv.js","./dist-5ubE-ycm.js","./net-DhTU2aO1.js","./mushaf-yNKrwBWf.js","./fontPack-Dkz1cOvN.js","./config-CTbKjme1.js","./keptAudio-CKcDH_Fk.js","./qdc-DUe5GoDI.js","./db-DtrGoKOh.js","./mp3quran-BOK-wKiq.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { c as isFavourite } from "./reciterDownload-DJDqNRIz.js";
//#region src/ui/favStar.ts
/** The ★ beside a reciter in a list (inside the row's button: a span, like the voice sample). */
function starButton(r, surah, onChange) {
	const on = isFavourite(r.id);
	const open = (e) => {
		e.stopPropagation();
		e.preventDefault();
		haptic();
		__vitePreload(() => import("./favourite-C22q7bX2.js").then((m) => {
			if (isFavourite(r.id)) m.manageFavourite(r, surah, onChange);
			else m.askDownload(r, surah, onChange);
		}), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]), import.meta.url);
	};
	return h("span", {
		class: `fav-star${on ? " on" : ""}`,
		role: "button",
		tabindex: "0",
		"aria-pressed": String(on),
		"aria-label": t(on ? "fav.manage" : "fav.add", { name: r.short }),
		title: t(on ? "fav.manage" : "fav.add", { name: r.short }),
		onclick: open,
		onkeydown: (e) => {
			if (e.key === "Enter" || e.key === " ") open(e);
		}
	}, on ? "★" : "☆");
}
//#endregion
export { starButton as t };
