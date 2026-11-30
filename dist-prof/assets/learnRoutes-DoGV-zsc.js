const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./lesson-s8Qs53zi.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./suraName-D2lvx9kX.js","./icons-YSrudWjy.js","./prefs-Dousdwez.js","./translations-B1_eCan4.js","./quran-B448pIRj.js","./journey-DH50JNp1.js","./config-CTbKjme1.js","./kids-BhSadXWQ.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./learnLamps-N0LadlBY.js","./reciters-CcksF1jw.js","./reciterDownload-DJDqNRIz.js","./mushafDownload-Plx_pvKv.js","./mushaf-yNKrwBWf.js","./fontPack-Dkz1cOvN.js","./keptAudio-CKcDH_Fk.js","./qdc-DUe5GoDI.js","./db-DtrGoKOh.js","./mp3quran-BOK-wKiq.js","./words-hPe8uOS3.js","./front-BN6Y0dwF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./hifzBadge-CJFELdWd.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./celebrate-BWXqjiGI.js","./theme-k6MlSVrf.js","./badges-z1i7X8Bw.js","./badges-1NrKG80W.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css","./recordings-CeLF9wbD.js","./learn-zCIuizby.js","./harakatClips-CCr4ELHC.js","./clipFiles-OzQZNDhZ.js","./pageMemory-DGn4cd_8.js","./practice-CdRCJzAG.js","./learnLamps-B8Aa7Csk.js","./follow-CdmXsGc0.js","./tasmi-4hFXR6HS.js","./follow-hy3kveOR.js","./report-DQ7TFoIw.js","./learn-DXYxJsE8.css","./learnPath-j2tHU3NB.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./lite-88F_HzYh.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./inbox-BUNBcd5V.js","./notifs-B88q7nrc.js","./claims-D9n5EOuS.js","./season-CBBvTCD8.js","./ramadan-CWNyozOs.js","./wardrobe-s-Wc8i5V.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js","./notifs-UWCEVi_n.js","./lightChip-BAcUgTUI.css","./lightChip-CstGjd--.js","./svgPicture-BhCCttkh.js","./surahTheme-uRsZKlFb.js","./noor-DlWGYzSc.js","./noor-Cug4wbR-.css","./learnPath-CyPqQ9rC.css","./pageMemory-CkV8FTDT.js","./harakatReview-BhqX0hfA.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/ui/learnRoutes.ts
async function learnRoute(screen, a, b) {
	if (Number(a)) return (await __vitePreload(async () => {
		const { showLesson } = await import("./lesson-s8Qs53zi.js");
		return { showLesson };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66]), import.meta.url)).showLesson(screen, Number(a), b);
	if (a === "hifz" || a === "garden" || a === "tree") return (await __vitePreload(async () => {
		const { showHifzShelf } = await import("./learnPath-j2tHU3NB.js");
		return { showHifzShelf };
	}, __vite__mapDeps([67,1,2,3,4,5,6,8,7,9,10,68,69,70,13,14,15,16,71,72,73,74,12,17,28,43,36,33,34,44,32,75,76,77,78,79,80,41,81,82,83,84,85,86,56,59,60,87,61,29,30,31,88,40,39,42,89,66,90]), import.meta.url)).showHifzShelf(screen);
	if (a === "pages") return (await __vitePreload(async () => {
		const { showPageMap } = await import("./pageMemory-CkV8FTDT.js");
		return { showPageMap };
	}, __vite__mapDeps([91,1,2,3,4,5,8,7,6,9,10,68,69,70,13,14,15,16,11,12,17,27,29,30,31,85,84,56,57,58,59,62,64,65,66,90]), import.meta.url)).showPageMap(screen, b);
	if (a === "page") return (await __vitePreload(async () => {
		const { showPageDrill } = await import("./pageMemory-CkV8FTDT.js");
		return { showPageDrill };
	}, __vite__mapDeps([91,1,2,3,4,5,8,7,6,9,10,68,69,70,13,14,15,16,11,12,17,27,29,30,31,85,84,56,57,58,59,62,64,65,66,90]), import.meta.url)).showPageDrill(screen, b ?? "1");
	if (a === "review") return (await __vitePreload(async () => {
		const { showHarakatReview } = await import("./harakatReview-BhqX0hfA.js");
		return { showHarakatReview };
	}, __vite__mapDeps([92,1,2,3,5,8,7,6,13,10,14,15,16,58,56,66]), import.meta.url)).showHarakatReview(screen);
	return (await __vitePreload(async () => {
		const { showPath } = await import("./learnPath-j2tHU3NB.js");
		return { showPath };
	}, __vite__mapDeps([67,1,2,3,4,5,6,8,7,9,10,68,69,70,13,14,15,16,71,72,73,74,12,17,28,43,36,33,34,44,32,75,76,77,78,79,80,41,81,82,83,84,85,86,56,59,60,87,61,29,30,31,88,40,39,42,89,66,90]), import.meta.url)).showPath(screen);
}
//#endregion
export { learnRoute };
